// Run from any checkout after installing both pnpm workspaces.
const fs = require('node:fs')
const path = require('node:path')
const { createRequire } = require('node:module')
const { spawnSync } = require('node:child_process')
const { randomBytes } = require('node:crypto')

const root = path.resolve(__dirname, '..')
const backend = path.join(root, 'project', 'aitoearn-backend')
const web = path.join(root, 'project', 'aitoearn-web')
const fromBackend = createRequire(path.join(backend, 'package.json'))
const fromWeb = createRequire(path.join(web, 'package.json'))
const yaml = fromBackend('yaml')
const privateDir = path.join(root, '.local')
const tokenFile = path.join(privateDir, 'login-token')
const services = ['server', 'ai']
const configDir = name => path.join(backend, 'apps', 'aitoearn-' + name, 'config')
const configFile = name => path.join(configDir(name), 'local.config.yaml')
const readYaml = file => yaml.parse(fs.readFileSync(file, 'utf8'))
const origin = port => 'http://127.0.0.1:' + port

function prepareConfigs() {
  const existing = services.filter(name => fs.existsSync(configFile(name)))
  if (existing.length === 2) return
  if (existing.length) throw Error('Only one local.config.yaml exists. Restore its matching configuration before starting.')
  const auth = { secret: randomBytes(32).toString('hex'), internalToken: randomBytes(32).toString('hex') }
  const ports = { server: Number(process.env.AITO_SOURCE_SERVER_PORT || 3002), ai: Number(process.env.AITO_SOURCE_AI_PORT || 3010) }
  for (const name of services) {
    const config = readYaml(path.join(configDir(name), 'config.yaml'))
    config.listenHost = '127.0.0.1'
    config.port = ports[name]
    config.auth = auth
    config.mongodb.uri = 'mongodb://127.0.0.1:27018/?replicaSet=rs0&directConnection=true'
    config.redis = { host: '127.0.0.1', port: 6380 }
    config.redlock.redis = { ...config.redis }
    config.assets.endpoint = origin(9100)
    config.assets.publicEndpoint = config.assets.endpoint
    config.assets.cdnEndpoint = config.assets.endpoint + '/' + config.assets.bucketName
    if (name === 'server') {
      config.channel.channelDb.uri = config.mongodb.uri
      config.aiClient = { baseUrl: origin(ports.ai), token: auth.internalToken }
    } else {
      config.serverClient.baseUrl = origin(ports.server)
    }
    fs.writeFileSync(configFile(name), yaml.stringify(config), { flag: 'wx', mode: 0o600 })
  }
}

function node(args, cwd, overrides, input) {
  const child = spawnSync(process.execPath, args, {
    cwd, env: { ...process.env, ...overrides }, input,
    stdio: [input ? 'pipe' : 'inherit', 'inherit', 'inherit'],
  })
  if (child.error) throw child.error
  if (child.status !== 0) process.exit(child.status ?? 1)
}

async function main() {
  const action = process.argv[2]
  if (!['setup', 'web', ...services].includes(action)) throw Error('Usage: node scripts/source-dev.cjs setup|server|ai|web')
  if (action === 'setup') prepareConfigs()
  const server = readYaml(configFile('server'))
  const ai = readYaml(configFile('ai'))
  if (action === 'setup') {
    if (server.auth.secret !== ai.auth.secret || server.aiClient.token !== ai.auth.internalToken)
      throw Error('Check auth.secret and the internal service token in the two local configurations.')
    if (server.assets.endpoint !== origin(9100) || !server.mongodb.uri.startsWith('mongodb://127.0.0.1:27018/'))
      throw Error('Setup initializes only the isolated source database and storage. Check the existing local.config.yaml files.')
    const { S3Client, HeadBucketCommand, CreateBucketCommand, PutBucketPolicyCommand } = fromBackend('@aws-sdk/client-s3')
    const assets = server.assets
    const client = new S3Client({ endpoint: assets.endpoint, region: assets.region, forcePathStyle: true,
      credentials: { accessKeyId: assets.accessKeyId, secretAccessKey: assets.secretAccessKey } })
    const Bucket = assets.bucketName
    try { await client.send(new HeadBucketCommand({ Bucket })) }
    catch (error) {
      if (error.$metadata?.httpStatusCode !== 404) throw error
      await client.send(new CreateBucketCommand({ Bucket }))
    }
    await client.send(new PutBucketPolicyCommand({ Bucket, Policy: JSON.stringify({ Version: '2012-10-17',
      Statement: [{ Effect: 'Allow', Principal: { AWS: ['*'] }, Action: ['s3:GetObject'], Resource: ['arn:aws:s3:::' + Bucket + '/*'] }] }) }))
    client.destroy()
    fs.mkdirSync(privateDir, { recursive: true, mode: 0o700 })
    node(['--input-type=module', '-'], backend, { MONGO_URI: server.mongodb.uri, DB_NAME: server.mongodb.dbName,
      JWT_SECRET: server.auth.secret, AUTO_LOGIN_TOKEN_PATH: tokenFile }, fs.readFileSync(path.join(__dirname, 'init.mjs')))
    return
  }
  if (action === 'web') {
    const port = Number(process.env.AITO_SOURCE_WEB_PORT || 6061)
    node([fromWeb.resolve('next/dist/bin/next'), 'dev', '--hostname', '127.0.0.1', '--port', String(port)], web, {
      AITO_LOCAL_DEBUG: '1', NEXT_PUBLIC_LOCAL_DOUYIN: '1', NEXT_PUBLIC_LOCAL_CHANNEL_STORAGE: 'mongo', NEXT_PUBLIC_LOCAL_WORKER_PORT: process.env.AITO_SOURCE_WORKER_PORT || '3086',
      NEXT_PUBLIC_HOST_URL: origin(port), NEXT_PUBLIC_API_URL: '/api',
      AITO_SOURCE_SERVER_URL: origin(server.port), AITO_SOURCE_AI_URL: origin(ai.port),
      NEXT_PUBLIC_OSS_URL: server.assets.cdnEndpoint, NEXT_PUBLIC_OSS_URL_PROXY: '/oss',
      AUTO_LOGIN_TOKEN: fs.readFileSync(tokenFile, 'utf8').trim(),
    })
    return
  }
  const app = 'aitoearn-' + action
  node([fromBackend.resolve('nx/bin/nx.js'), 'run', app + ':serve:local',
    '--buildTarget=' + app + ':build', '--inspect=false', '--outputStyle=static'], backend,
    { NX_DAEMON: 'false', NX_TUI: 'false', NX_NO_CLOUD: 'true' })
}

main().catch(error => { console.error(error.message); process.exitCode = 1 })
