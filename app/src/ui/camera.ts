/* The front camera, shown back to the person like a mirror. Nothing is recorded: the picture goes straight to the screen. */
let stream: MediaStream | null = null, watching = 0;
export async function openCamera() {
  if (camera()) return;
  stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 720 } } });
}
export const camera = () => (stream?.getVideoTracks()[0]?.readyState === 'live' ? stream : null);
export const shutter = (open: boolean) => stream?.getVideoTracks().forEach((t) => { t.enabled = open; });
const close = () => { stream?.getTracks().forEach((t) => t.stop()); stream = null; };
/** Off as soon as nobody is looking. */
export function watchCamera() { watching++; return () => { watching--; setTimeout(() => { if (!watching) close(); }, 50); }; }
