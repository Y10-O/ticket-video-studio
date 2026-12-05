from collections import deque
from threading import BoundedSemaphore, Condition, Thread
import time
from uuid import uuid4

from . import badminton, catalog, ticket_selection, tickets
from .host import LocalWriter, Reaction, idle_opening, noise, trade_question, unsupported_terms
from .semantic import select_answer
from .upstream import narration_segments

class Show:
    def __init__(self, products, voice, catalog_path=catalog.CATALOG, semantic=select_answer, writer=None, sketchbook=None):
        self.book = sketchbook
        self.products = [self.book.profile] if self.book else catalog.validate(products)
        self.voice, self.path, self.semantic = voice, catalog_path, semantic
        self.active, self.previous = self.products[0]["id"], None
        self.cond = Condition()
        self.running = self.closed = False
        self.mode = "operator"
        self.epoch = self.index = self.inflight = 0
        self.ack_due = None
        self.replies, self.drafts, self.events = deque(), deque(maxlen=40), deque(maxlen=30)
        self.seen = {}
        self.topics = {}
        self.playing = None
        self.error = ""
        self.writer = writer if writer is not None else LocalWriter()
        self.chat_slots = BoundedSemaphore(2)
        self.history = {}
        self.ticket_choices = {}
        self.last_ticket_topic = self.return_to_tickets = None
        self._reset_script()
        self.worker = Thread(target=self._work, name="shop-speaker", daemon=True)
        self.planner = Thread(target=self._plan, name="shop-script", daemon=True)
        self.worker.start()
        self.planner.start()

    def _reset_script(self):
        self.round = 1
        self.lines = (idle_opening(self.product()) if self.mode == "rehearsal"
                      else narration_segments(tuple(self.product()["intro"])))
        self.openers = deque(maxlen=12)
        self.next_plan = None
        self.plan_requested = False
        self.script_source = "俏皮暖场" if self.mode == "rehearsal" else "商品讲稿"

    def _plan(self):
        while True:
            with self.cond:
                self.cond.wait_for(lambda: self.closed or self.running and self.plan_requested
                                   and self.next_plan is None and not self.inflight and not self.replies)
                if self.closed:
                    return
                epoch, product, number = self.epoch, self.product(), self.round + 1
                recent = tuple(self.openers)
            def yield_to_chat():
                return self.epoch != epoch or self.mode == "rehearsal" and bool(self.inflight or self.replies)
            plan = self.writer.next_round(product, number, recent, yield_to_chat)
            prewarm = getattr(self.voice, "prewarm", None)
            if prewarm:
                for text in plan[1]:
                    with self.cond:
                        if self.epoch != epoch or self.inflight or self.replies:
                            break
                    prewarm(text)
            with self.cond:
                if not yield_to_chat():
                    self.next_plan = plan
                    self.cond.notify_all()

    def _event(self, kind, text):
        self.events.appendleft({"kind": kind, "text": text, "time": time.strftime("%H:%M:%S")})

    def _interrupt(self):
        if self.book:
            self.book.draw(False)
        self.epoch += 1
        self.inflight = 0
        self.ack_due = None
        self.voice.stop()
        self.playing = None
        self.replies.clear()
        self.drafts.clear()
        self.seen.clear()
        self.history.clear()
        self.ticket_choices.clear()
        self.last_ticket_topic = self.return_to_tickets = None
        self.plan_requested = False
        self.next_plan = None
        self.cond.notify_all()

    def select(self, ident):
        with self.cond:
            if ident not in {p["id"] for p in self.products}:
                raise ValueError("商品不存在")
            if ident != self.active:
                self._interrupt()
                self.previous, self.active, self.index = self.active, ident, 0
                self._reset_script()
                self._event("切品", self.product()["name"])

    def product(self):
        return next(p for p in self.products if p["id"] == self.active)

    def replace_products(self, rows):
        with self.cond:
            catalog.save(rows, self.path)
            self._interrupt()
            self.products = rows
            self.topics.clear()
            self.active = self.active if any(p["id"] == self.active for p in rows) else rows[0]["id"]
            self.previous, self.index = None, 0
            self._reset_script()
            self._event("资料", "商品资料已更新")

    def control(self, action, mode):
        with self.cond:
            if action == "stop":
                self.running = False
                self.topics.clear()
                self._interrupt()
            elif action == "start" and mode in ("operator", "rehearsal"):
                if self.book:
                    mode = "rehearsal"
                if not self.running or mode != self.mode:
                    mode_changed = mode != self.mode
                    self._interrupt()
                    self.running, self.mode, self.error = True, mode, ""
                    if mode_changed:
                        self.index = 0
                        self._reset_script()
                    if self.book:
                        self.book.draw(True)
            else:
                raise ValueError("未知播控操作")
            self.cond.notify_all()

    def comment(self, question, username="观众", event_id="", source="测试"):
        question = question.strip()
        if not 1 <= len(question) <= 300:
            raise ValueError("弹幕须在 1 至 300 字之间")
        with self.cond:
            if not self.running:
                return "已暂停"
            stamp = time.monotonic()
            self.seen = {k:t for k,t in self.seen.items() if stamp-t < 60}
            key = ("id", source, event_id) if event_id else None
            content_key = ("text",source,username,catalog.normalize(question))
            if key in self.seen or stamp-self.seen.get(content_key, -1000) < 15:
                return "重复弹幕"
            if noise(question):
                self.seen[content_key] = stamp
                self._event("跳过", username[:40] + " · " + question)
                return "已跳过"
            if self.inflight + len(self.replies) + len(self.drafts) >= 40:
                return "队列已满"
            if key:
                self.seen[key] = stamp
            self.seen[content_key] = stamp
            epoch = self.epoch
            sourced = self.product().get("stage") == "tickets"
            arena = sourced or badminton.active(self.product())
            viewer = (source, username)
            ticket = None
            choice = None
            if arena:
                self.ticket_choices = {k:v for k,v in self.ticket_choices.items() if stamp-v[1] < 180}
                previous, _ = self.ticket_choices.get(viewer, (ticket_selection.Selection(), 0))
                quote = ticket_selection.quote(self.product(), question, previous)
                if quote:
                    speech, cue, choice = quote
                    if choice:
                        self.ticket_choices[viewer] = (choice, stamp)
                    ticket = (speech, cue)
                else:
                    ticket = tickets.reply(self.product(), question) if sourced else badminton.answer(self.product(), question)
                ident, answer = self.active, ticket[0] if ticket else catalog.UNKNOWN
            elif self.book:
                self.book.draw(False)
                ident, answer = self.active, catalog.UNKNOWN
            else:
                ident, answer = catalog.answer_for(self.products, self.active, self.previous, question)
            product = next(p for p in self.products if p["id"] == ident)
            if self.book:
                product = {**product, "deskScene": self.book.snapshot()["detail"], "deskHost": self.book.host_name}
            topic = catalog.topic_text(product, question)
            history = [pair for answered_at,pair in self.history.get(viewer,()) if stamp-answered_at < 180]
            self.topics = {k:v for k,v in self.topics.items() if stamp-v[1] < 180}
            if topic in ("", "呢") and viewer in self.topics and answer == product["intro"][0]:
                topic = self.topics[viewer][0]
                ident, answer = catalog.answer_for([product], ident, None, topic)
            self.inflight += 1
        try:
            reaction = Reaction("答疑", answer)
            if answer == catalog.UNKNOWN:
                commerce = not arena and not self.book
                missing_evidence = commerce and unsupported_terms(question, product)
                if commerce and not missing_evidence:
                    answer = self.semantic(product, topic or question)
                if answer != catalog.UNKNOWN:
                    reaction = Reaction("答疑", answer)
                elif commerce and (trade_question(question, product) or missing_evidence):
                    reaction = Reaction("待核实",catalog.UNKNOWN)
                else:
                    reaction = Reaction("跳过")
                    with self.cond:
                        waiting = self.drafts if self.mode == "operator" else self.replies
                        can_chat = self.epoch == epoch and len(waiting) < 3
                    if can_chat and self.chat_slots.acquire(blocking=False):
                        try:
                            with self.cond:
                                if not self.book and self.epoch == epoch and self.mode == "rehearsal" and self.ack_due is None:
                                    self.ack_due = time.monotonic() + 1.5
                                    self.cond.notify_all()
                            reaction = self.writer.reply(product,question,history,lambda: self.epoch != epoch)
                        finally:
                            self.chat_slots.release()
        except Exception:
            with self.cond:
                if self.epoch == epoch:
                    self._finish_comment()
            raise
        with self.cond:
            if epoch != self.epoch:
                return "商品或播控状态已变更"
            self._finish_comment()
            waiting = self.drafts if self.mode == "operator" else self.replies
            if reaction.kind == "跳过" or (reaction.kind in ("闲聊","追问") and len(waiting) >= 3):
                self._event("跳过", username[:40] + " · " + question)
                return "已跳过"
            answer = reaction.text
            if arena and (answer in (badminton.UNCONFIRMED, tickets.UNKNOWN, tickets.STOCK, tickets.PURCHASE) or reaction.kind == "待核实"):
                fallback = tickets.UNKNOWN if sourced else badminton.UNCONFIRMED
                reaction = Reaction("待核实", ticket[0] if ticket else fallback)
                answer = reaction.text
            if topic and any(row["answer"] == answer for row in product["faq"]):
                self.topics[viewer] = (topic, stamp)
            item = {"id":uuid4().hex, "kind":reaction.kind, "text":answer, "question":question,
                    "product":ident,"viewer":viewer,"dynamic":reaction.kind in ("闲聊","追问")}
            if arena:
                item["cue"] = ticket[1] if ticket else ("rules" if reaction.kind == "待核实" else "chat")
                ticket_selection.attach_card(item, product, choice)
            self._event(source, username[:40] + " · " + question)
            if self.mode == "operator":
                self.drafts.append(item)
            elif reaction.kind in ("答疑","待核实"):
                before = next((i for i,r in enumerate(self.replies) if r["kind"] in ("闲聊","追问")),len(self.replies))
                self.replies.insert(before,item)
            else:
                self.replies.append(item)
            self.cond.notify_all()
            return "已接收"

    def _finish_comment(self):
        self.inflight -= 1
        if not self.inflight:
            self.ack_due = None
        self.cond.notify_all()

    def approve(self, ident):
        with self.cond:
            if not self.running or self.mode != "operator":
                raise ValueError("请先开启人工主持")
            if len(self.replies) >= 40:
                raise ValueError("待播队列已满")
            if ident == "next":
                if any(i["kind"] == "讲解" for i in self.replies) or self.playing and self.playing["kind"] == "讲解":
                    raise ValueError("上一段讲解正在准备或播出")
                self.replies.append(self._intro())
            else:
                item = next((r for r in self.drafts if r["id"] == ident), None)
                if item is None:
                    raise ValueError("草稿已失效")
                self.drafts.remove(item)
                self.replies.append(item)
            self.cond.notify_all()

    def _intro(self):
        text = self.lines[self.index]
        item = {"kind":"讲解","text":text,"product":self.active,"dynamic":text in self.openers}
        if badminton.active(self.product()):
            item["cue"] = next((row["cue"] for row in self.product()["faq"] if row["answer"] == text),
                               badminton.narration_cue(text))
        elif self.product().get("stage") == "tickets":
            item["cue"] = next((row["cue"] for row in self.product()["faq"] if row["answer"] == text), "overview")
        return item

    def _advance_script(self):
        self.index = (self.index + 1) % len(self.lines)
        if self.index == 0 and self.next_plan is not None:
            self.lines, openers, generated = self.next_plan
            self.openers.extend(openers)
            self.round += 1
            self.script_source = "AI 编排" if generated else "商品资料"
            self.next_plan = None
            self.plan_requested = False

    def _next_item(self):
        while not self.closed:
            timeout = None
            if self.running and self.replies:
                return self.replies.popleft()
            if self.running and self.mode == "rehearsal":
                if self.book:
                    self.book.draw(not self.inflight)
                    self.cond.wait()
                    continue
                if not self.inflight:
                    if self.return_to_tickets:
                        recap, self.return_to_tickets = self.return_to_tickets, None
                        return recap
                    return self._intro()
                if self.ack_due:
                    timeout = self.ack_due - time.monotonic()
                    if timeout <= 0:
                        self.ack_due = 0
                        return {"kind":"接话","text":"唔，让我想想。","product":self.active,"dynamic":False}
            self.cond.wait(timeout)

    def _work(self):
        while True:
            with self.cond:
                item = self._next_item()
                if item is None:
                    return
                epoch = self.epoch
                self.playing = {**item, "preparing":True}
                if item["kind"] == "讲解":
                    self.plan_requested = True
                    self.cond.notify_all()
            try:
                prepare = getattr(self.voice, "prepare_dynamic", self.voice.prepare) if item["dynamic"] else self.voice.prepare
                path, duration, envelope = prepare(item["text"])
                with self.cond:
                    if epoch != self.epoch:
                        continue
                    if self.mode == "rehearsal" and (
                        item["kind"] in ("讲解", "接回") and (self.replies or self.inflight)
                        or item["kind"] == "接话" and (self.replies or not self.inflight)
                    ):
                        self.playing = None
                        continue
                    self.voice.play(path)
                    if self.book:
                        self.error = ""
                    self.playing = {**item,"start":time.time(),"duration":duration,"envelope":envelope}
                    if self.cond.wait_for(lambda: epoch != self.epoch, timeout=duration):
                        continue
                    if item["kind"] == "讲解":
                        self._advance_script()
                    elif "viewer" in item:
                        now = time.monotonic()
                        self.history = {k:v for k,v in self.history.items() if now-v[-1][0] < 180}
                        turns = self.history.setdefault(item["viewer"],deque(maxlen=2))
                        turns.append((now,(item["question"],item["text"])))
                        if item["kind"] == "闲聊":
                            if self.last_ticket_topic:
                                recap, spoken_at = self.last_ticket_topic
                                self.return_to_tickets = recap if now-spoken_at < 180 else None
                                self.last_ticket_topic = None
                        elif item["kind"] in ("答疑","待核实"):
                            self.last_ticket_topic = (item["recap"], now) if item.get("recap") else None
                            self.return_to_tickets = None
                    self._event(item["kind"], item["text"])
                    self.playing = None
                    if self.book and not (self.inflight or self.replies):
                        self.book.draw(True)
                    pause = 1.6 if self.mode == "rehearsal" and "viewer" in item else 0.55
                    self.cond.wait_for(lambda: epoch != self.epoch or self.replies, timeout=pause)
            except Exception as exc:
                with self.cond:
                    if epoch == self.epoch:
                        if self.book:
                            self.playing = None
                        else:
                            self.running = False
                            self._interrupt()
                        self.error = str(exc)
                        self._event("播出错误", self.error)

    def snapshot(self):
        with self.cond:
            p = self.product()
            arena = None
            if p.get("stage") == "tickets":
                arena = {"tiers":p["tiers"], "source":p["source"], "sport":p["sport"]}
            elif badminton.active(p):
                arena = {"tiers":p["tiers"], "sessionLabels":p.get("sessionLabels", [])}
            return {"active":self.active,"product":self.product()["name"],"running":self.running,"mode":self.mode,
                    "arena":arena, "workroom":self.book.snapshot() if self.book else None,
                    "products":[{"id":p["id"],"name":p["name"]} for p in self.products],
                    "playing":self.playing,"drafts":list(self.drafts),"events":list(self.events),
                    "pending":len(self.replies),"error":self.error,"index":self.index+1,"round":self.round,
                    "script_source":self.script_source,"generation_note":self.writer.last_error,
                    "thinking":self.running and self.mode == "rehearsal" and bool(self.inflight),
                    "next":self._intro()["text"],"serverTime":time.time()}

    def close(self):
        with self.cond:
            self.closed = True
            self._interrupt()
        self.worker.join(timeout=36)
        self.planner.join(timeout=36)
