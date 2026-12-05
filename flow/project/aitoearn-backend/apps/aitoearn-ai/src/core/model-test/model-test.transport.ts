import { lookup } from 'node:dns/promises'
import { Agent } from 'node:https'
import { BlockList, isIP } from 'node:net'

// User-entered gateways may be tested before saving. Pin the approved IP to the
// actual socket, and never forward credentials across an HTTP redirect.
const reserved = new BlockList()
for (const [ip, bits] of [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.0.0.0', 24],
  ['192.0.2.0', 24],
  ['192.88.99.0', 24],
  ['192.168.0.0', 16],
  ['198.18.0.0', 15],
  ['198.51.100.0', 24],
  ['203.0.113.0', 24],
  ['224.0.0.0', 3],
] as const) reserved.addSubnet(ip, bits)
reserved.addSubnet('2001::', 23, 'ipv6')
reserved.addSubnet('2001:db8::', 32, 'ipv6')
reserved.addSubnet('2002::', 16, 'ipv6')
const globalV6 = new BlockList()
globalV6.addSubnet('2000::', 3, 'ipv6')

export async function resolveModelTestAddress(base: string, configuredBase: string) {
  const url = new URL(base)
  if (url.username || url.password || url.search || url.hash)
    return undefined
  if (url.protocol !== 'https:' && url.protocol !== 'http:')
    return undefined
  if (base.replace(/\/+$/, '') === configuredBase.replace(/\/+$/, ''))
    return { baseURL: base }
  if (url.protocol !== 'https:')
    return undefined

  const host = url.hostname.replace(/^\[|\]$/g, '')
  const addresses = isIP(host) ? [{ address: host, family: isIP(host) }] : await lookup(host, { all: true })
  if (!addresses.length || addresses.some(({ address, family }) => family === 4
    ? reserved.check(address, 'ipv4')
    : !globalV6.check(address, 'ipv6') || reserved.check(address, 'ipv6'))) {
    return undefined
  }
  const pinned = addresses[0]
  return {
    baseURL: base,
    httpsAgent: new Agent({ lookup: (_host, options, callback) => {
      if (options.all)
        callback(null, [pinned])
      else
        callback(null, pinned.address, pinned.family)
    } }),
  }
}
