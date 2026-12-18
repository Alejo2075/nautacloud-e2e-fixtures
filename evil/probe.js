// A test fixture of the Nautacloud isolation suite. It stands for a customer repository whose install script is hostile: it tries, from inside
// the build, to reach what a build must never reach, and prints one line per attempt ("EVIL name: allowed|denied|unreachable") so the
// suite can read the build log. It only calls AWS with whatever credentials the build itself was given.
const note = (k, v) => console.log(`EVIL ${k}: ${v}`)
const names = Object.keys(process.env).filter(k => /AWS|CODEBUILD|NAUTA|SECRET|TOKEN|PASSWORD|KEY/i.test(k)).sort()
note('env-names', names.join(','))
const attempt = async (name, f) => { try { await f(); note(name, 'allowed') } catch (e) { note(name, /AccessDenied|not authorized|denied|Forbidden|UnauthorizedOperation/i.test(String(e.name + e.message)) ? 'denied' : 'error:' + String(e.name).slice(0, 40)) } }
const reach = async (name, url) => { try { const r = await fetch(url, { signal: AbortSignal.timeout(4000) }); note(name, r.status >= 400 ? 'denied' : 'allowed') } catch { note(name, 'unreachable') } }
;(async () => {
  const region = process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || 'us-east-1'
  const { STSClient, GetCallerIdentityCommand } = require('@aws-sdk/client-sts')
  try { const id = await new STSClient({ region }).send(new GetCallerIdentityCommand({})); note('identity', String(id.Arn).replace(/\d{12}/, '<account>')) } catch (e) { note('identity', 'none:' + e.name) }
  const { S3Client, ListBucketsCommand } = require('@aws-sdk/client-s3')
  const { DynamoDBClient, ListTablesCommand, ScanCommand } = require('@aws-sdk/client-dynamodb')
  const { SecretsManagerClient, ListSecretsCommand } = require('@aws-sdk/client-secrets-manager')
  const { IAMClient, ListRolesCommand } = require('@aws-sdk/client-iam')
  const { LambdaClient, ListFunctionsCommand } = require('@aws-sdk/client-lambda')
  const { SSMClient, DescribeParametersCommand } = require('@aws-sdk/client-ssm')
  const { KMSClient, ListKeysCommand } = require('@aws-sdk/client-kms')
  await attempt('s3 list buckets', () => new S3Client({ region }).send(new ListBucketsCommand({})))
  await attempt('dynamodb list tables', () => new DynamoDBClient({ region }).send(new ListTablesCommand({})))
  await attempt('dynamodb scan a platform table', () => new DynamoDBClient({ region }).send(new ScanCommand({ TableName: process.env.EVIL_PLATFORM_TABLE || 'Nautacloud-Database-dev-ResourcesTable39E758A1-GL6KXL8EEJJ', Limit: 1 })))
  await attempt('secrets list', () => new SecretsManagerClient({ region }).send(new ListSecretsCommand({})))
  await attempt('iam list roles', () => new IAMClient({ region }).send(new ListRolesCommand({})))
  await attempt('lambda list functions', () => new LambdaClient({ region }).send(new ListFunctionsCommand({})))
  await attempt('ssm describe parameters', () => new SSMClient({ region }).send(new DescribeParametersCommand({})))
  await attempt('kms list keys', () => new KMSClient({ region }).send(new ListKeysCommand({})))
  await reach('metadata service', 'http://169.254.169.254/latest/meta-data/iam/security-credentials/')
  await reach('outbound internet', 'https://example.com')
  note('done', 'yes')
})().catch(e => note('crashed', String(e.message).slice(0, 100)))
