/** Times one statement on the monotonic clock. Once invalidated, it can never report a time. */
export class ResponseTimer {
  private from: number | null = null;
  private valid = false;

  constructor(private now: () => number = () => performance.now()) {}

  start() { this.from = this.now(); this.valid = true; }

  /** Call when the app loses focus, is hidden, or is paused. */
  invalidate() { this.valid = false; }

  /** For drawing only. Keeps running even when the measurement is no longer valid. */
  elapsed() { return this.from === null ? 0 : Math.max(0, this.now() - this.from); }

  stop(): number | null {
    const ms = this.valid && this.from !== null ? Math.round(this.elapsed()) : null;
    this.from = null; this.valid = false;
    return ms;
  }
}
