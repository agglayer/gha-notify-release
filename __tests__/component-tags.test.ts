import { beforeEach, describe, expect, it, jest } from '@jest/globals'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mockPostMessage = jest.fn<any>()
jest.mock('@slack/web-api', () => ({
  WebClient: jest.fn().mockImplementation(() => ({
    chat: { postMessage: mockPostMessage }
  }))
}))

async function send(
  version: string,
  extra: { imageLocation?: string; releaseNotes?: string } = {}
) {
  const { sendReleaseNotification } = await import('../src/slack.js')
  await sendReleaseNotification('xoxb-1', 'releases', {
    version,
    releaseUrl: 'https://github.com/o/r/releases/tag/x',
    repositoryName: 'o/r',
    ...extra
  })
  const arg = mockPostMessage.mock.calls[0][0] as {
    text: string
    attachments: { blocks: { text: { text: string } }[] }[]
  }
  return {
    text: arg.text,
    body: arg.attachments[0].blocks[0].text.text.replace(
      /_Released at .*_/,
      '_Released at T_'
    )
  }
}

describe('component tags', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockPostMessage.mockResolvedValue({ ok: true })
  })

  it('keeps the plain tag message unchanged', async () => {
    const { text, body } = await send('v0.12.3')
    expect(text).toBe('🚀 *New Release*: `o/r` v0.12.3')
    expect(body).toBe(
      '🎉 New release is now available!\n\n🔗 <https://github.com/o/r/releases/tag/x|View Release>\n\n_Released at T_'
    )
  })

  it('names the component and the image from the input', async () => {
    const { text, body } = await send('aggkit/v0.13.0-rc.1', {
      imageLocation: 'europe-docker.pkg.dev/p/r/aggkit'
    })
    expect(text).toBe('🚀 *New Release*: `o/r` aggkit v0.13.0-rc.1')
    expect(body).toContain('📦 Image: `europe-docker.pkg.dev/p/r/aggkit`')
    expect(body).toContain('View Release')
  })

  it('takes the image from the release body', async () => {
    const { body } = await send('aggkit/v0.13.0', {
      releaseNotes: 'Image: europe-docker.pkg.dev/p/r/aggkit:v0.13.0'
    })
    expect(body).toContain(
      '📦 Image: `europe-docker.pkg.dev/p/r/aggkit:v0.13.0`'
    )
  })

  it('shows a plain tag image only when provided', async () => {
    const { body } = await send('v0.12.3', { imageLocation: 'ghcr.io/o/r' })
    expect(body).toContain('📦 Image: `ghcr.io/o/r`')
  })
})
