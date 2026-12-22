/**
 * DEMO BUILD ONLY. Where the app's `/api/...` requests go. In the demo they are answered
 * inside the browser by the demo server; nothing is sent over the network.
 * The demo server (with the word lists and themes) loads on the first request, so the
 * first screen appears before the game data has downloaded.
 */
type RequestHandler = (path: string, init: RequestInit) => Promise<Response>;

let handler: RequestHandler | null = null;

export async function answerRequest(path: string, init: RequestInit): Promise<Response> {
  if (handler === null) {
    const { createDemoServer } = await import("./demoServer");
    handler = createDemoServer().handle;
  }
  return handler(path, init);
}

/** Tests answer requests themselves (each test fakes the answers it needs). */
export function setRequestHandlerForTests(testHandler: RequestHandler): void {
  handler = testHandler;
}
