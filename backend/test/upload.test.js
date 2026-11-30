import fs from "node:fs";
import path from "node:path";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import request from "supertest";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

const UPLOAD_DIR = path.resolve(__dirname, "../uploads");
const PNG = Buffer.from("89504e470d0a1a0a0000000d49484452", "hex");

const PINATA_PIN_URL = "https://api.pinata.cloud/pinning/pinFileToIPFS";
const PINATA_AUTH_URL = "https://api.pinata.cloud/data/testAuthentication";
const THIRDWEB_UPLOAD_URL = "https://storage.thirdweb.com/ipfs/upload";

const handlers = [
  http.get(PINATA_AUTH_URL, () =>
    HttpResponse.json({ message: "Congratulations! You are communicating with the Pinata API!" }),
  ),
  http.post(PINATA_PIN_URL, () =>
    HttpResponse.json({
      IpfsHash: "QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG",
      PinSize: 16,
      Timestamp: "2024-01-01T00:00:00Z",
    }),
  ),
  http.post(THIRDWEB_UPLOAD_URL, () =>
    HttpResponse.json({ IpfsHash: "QmUNLLsPACCz1vLxQVkXqqLX5R1X345qqfHbsf67hvA3Nn" }),
  ),
];

const mockServer = setupServer(...handlers);
let app;

const tempFiles = () => (fs.existsSync(UPLOAD_DIR) ? fs.readdirSync(UPLOAD_DIR) : []);
const settle = () => new Promise((resolve) => setTimeout(resolve, 50));

beforeAll(async () => {
  process.env.PINATA_JWT = "test-jwt";
  process.env.THIRDWEB_SECRET_KEY = "test-secret";
  process.env.UPLOAD_RETRY_BASE_DELAY_MS = "1";
  mockServer.listen({ onUnhandledRequest: "error" });
  app = (await import("../src/app.js")).default;
});

afterEach(() => mockServer.resetHandlers());
afterAll(() => mockServer.close());

describe("GET /", () => {
  it("reports that the server is running", async () => {
    const res = await request(app).get("/");

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: "success", message: "IPFS Server is running" });
    expect(res.body).toHaveProperty("timestamp");
    expect(res.body).toHaveProperty("uptime");
  });
});

describe("unknown routes", () => {
  it("return a 404 with the requested path", async () => {
    const res = await request(app).get("/does-not-exist");

    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      error: "Route not found",
      code: "ROUTE_NOT_FOUND",
      path: "/does-not-exist",
    });
  });
});

describe("POST /api/upload-pinata", () => {
  it("rejects a request without a file", async () => {
    const res = await request(app).post("/api/upload-pinata");

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "No file uploaded", code: "NO_FILE" });
  });

  it("rejects a file type that is not allowed", async () => {
    const res = await request(app)
      .post("/api/upload-pinata")
      .attach("file", Buffer.from("<svg/>"), { filename: "x.svg", contentType: "image/svg+xml" });

    expect(res.status).toBe(415);
    expect(res.body).toEqual({
      error: "File type image/svg+xml is not allowed",
      code: "UNSUPPORTED_FILE_TYPE",
    });
  });

  it("uploads the file and returns the gateway url", async () => {
    const before = tempFiles();
    const res = await request(app)
      .post("/api/upload-pinata")
      .attach("file", PNG, { filename: "photo.png", contentType: "image/png" });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("success");
    expect(res.body.data).toMatchObject({
      ipfsUrl: "https://gateway.pinata.cloud/ipfs/QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG",
      ipfsHash: "QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG",
      fileName: "photo.png",
      size: PNG.length,
      mimeType: "image/png",
    });
    expect(new Date(res.body.data.timestamp).toString()).not.toBe("Invalid Date");

    await settle();
    expect(tempFiles()).toEqual(before);
  });

  it("returns a 500 when Pinata rejects the upload", async () => {
    mockServer.use(
      http.post(PINATA_PIN_URL, () =>
        HttpResponse.json({ error: "Something went wrong" }, { status: 500 }),
      ),
    );
    const before = tempFiles();

    const res = await request(app)
      .post("/api/upload-pinata")
      .attach("file", PNG, { filename: "photo.png", contentType: "image/png" });

    expect(res.status).toBe(500);
    expect(res.body.code).toBe("UPLOAD_ERROR");

    await settle();
    expect(tempFiles()).toEqual(before);
  }, 20_000);

  it("retries when Pinata is temporarily unavailable", async () => {
    let calls = 0;
    mockServer.use(
      http.post(PINATA_PIN_URL, () => {
        calls += 1;
        return calls === 1
          ? new HttpResponse("unavailable", { status: 503 })
          : HttpResponse.json({ IpfsHash: "QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG" });
      }),
    );

    const res = await request(app)
      .post("/api/upload-pinata")
      .attach("file", PNG, { filename: "photo.png", contentType: "image/png" });

    expect(res.status).toBe(200);
    expect(calls).toBe(2);
  });

  it("does not retry when Pinata rejects the credentials", async () => {
    let calls = 0;
    mockServer.use(
      http.post(PINATA_PIN_URL, () => {
        calls += 1;
        return HttpResponse.json({ error: "Invalid authentication" }, { status: 401 });
      }),
    );

    const res = await request(app)
      .post("/api/upload-pinata")
      .attach("file", PNG, { filename: "photo.png", contentType: "image/png" });

    expect(res.status).toBe(500);
    expect(res.body.error).toBe("Pinata authentication failed. Check your API keys.");
    expect(calls).toBe(1);
  });
});

describe("POST /api/upload-thirdweb", () => {
  it("rejects a request without a file", async () => {
    const res = await request(app).post("/api/upload-thirdweb");

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ error: "No file uploaded" });
  });

  it("uploads the file and returns the gateway url", async () => {
    const before = tempFiles();
    const res = await request(app)
      .post("/api/upload-thirdweb")
      .attach("file", PNG, { filename: "photo.png", contentType: "image/png" });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("success");
    expect(res.body.data).toMatchObject({
      ipfsHash: "QmUNLLsPACCz1vLxQVkXqqLX5R1X345qqfHbsf67hvA3Nn",
      fileName: "photo.png",
      size: PNG.length,
      mimeType: "image/png",
    });
    // The SDK rewrites the CID to v1 and appends the file index.
    expect(res.body.data.ipfsUrl).toMatch(
      /^https:\/\/[0-9a-f]{32}\.ipfscdn\.io\/ipfs\/bafybeiczsscdsbs7ffqz55asqdf3smv6klcw3gofszvwlyarci47bgf354\/0$/,
    );

    await settle();
    expect(tempFiles()).toEqual(before);
  });

  it("returns a 500 when the upload keeps failing", async () => {
    mockServer.use(
      http.post(THIRDWEB_UPLOAD_URL, () => new HttpResponse("unavailable", { status: 503 })),
    );

    const res = await request(app)
      .post("/api/upload-thirdweb")
      .attach("file", PNG, { filename: "photo.png", contentType: "image/png" });

    expect(res.status).toBe(500);
    expect(res.body.code).toBe("UPLOAD_ERROR");
  }, 20_000);
});

describe("GET /api/stats", () => {
  it("returns server statistics", async () => {
    const res = await request(app).get("/api/stats");

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("success");
    expect(res.body.data.limits.maxFileSize).toBe(100 * 1024 * 1024);
  });
});

describe("GET /api/pinata-test", () => {
  it("reports a working Pinata connection", async () => {
    const res = await request(app).get("/api/pinata-test");

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: "success", message: "Pinata connection working" });
  });

  it("reports a failed Pinata connection", async () => {
    mockServer.use(
      http.get(PINATA_AUTH_URL, () => HttpResponse.json({ error: "Invalid JWT" }, { status: 401 })),
    );

    const res = await request(app).get("/api/pinata-test");

    expect(res.status).toBe(500);
    expect(res.body).toMatchObject({ status: "error", message: "Pinata connection failed" });
  });
});
