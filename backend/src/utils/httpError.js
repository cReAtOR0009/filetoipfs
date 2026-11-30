// @ts-check

/** An error whose message and code are safe to send to the client. */
class HttpError extends Error {
  /**
   * @param {number} status HTTP status code.
   * @param {string} code Machine-readable error code.
   * @param {string} message Human-readable message.
   */
  constructor(status, code, message) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.code = code;
  }
}

module.exports = { HttpError };
