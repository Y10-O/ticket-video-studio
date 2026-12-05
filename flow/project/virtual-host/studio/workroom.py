"""The sketchbook clock belongs to the show, shared by the stage and the chat model."""
import time


FISH = ("圆滚滚的小鱼", "长尾巴的小鱼", "三角身子的小鱼")


class Sketchbook:
    def __init__(self, clock=time.monotonic, *, host_name="晓伊"):
        self.host_name = host_name
        self.profile = {"id": "xiaoyi-workroom", "name": f"{host_name}的工位", "aliases": [], "faq": [],
                        "intro": [f"{host_name}在工位上画画。"]}
        self.clock = clock
        self.elapsed = 0.0
        self.started = None

    def draw(self, enabled):
        if enabled and self.started is None:
            self.started = self.clock()
        elif not enabled and self.started is not None:
            self.elapsed += self.clock() - self.started
            self.started = None

    def snapshot(self):
        elapsed = self.elapsed + (self.clock() - self.started if self.started is not None else 0)
        page, seconds = divmod(elapsed, 38)
        index = int(page)
        fish = FISH[index % len(FISH)]
        progress = min(seconds / 32, 1)
        if progress < .15:
            detail = f"手账摊在桌上，{self.host_name}在待办清单边打勾，涂鸦的位置还是空的。"
        elif progress < .56:
            detail = f"清单已经打勾，{self.host_name}在纸角勾一条{fish}的轮廓，还没有画气泡。"
        elif progress < .81:
            detail = f"纸角有条{fish}，{self.host_name}正给它补眼睛和鱼鳍，还没有画气泡。"
        elif progress < 1:
            detail = f"纸上的{fish}已经成形，{self.host_name}正在它旁边画气泡。"
        else:
            detail = f"一条{fish}和旁边的三个气泡已经画好了，{self.host_name}在欣赏这页涂鸦。"
        return {"page": index + 1, "variant": index % len(FISH), "progress": progress,
                "drawing": self.started is not None, "detail": detail}
