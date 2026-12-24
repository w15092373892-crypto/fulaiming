/**
 * 生成 iOS WebClip 描述文件 (.mobileconfig)
 * 安装后可在 iPhone / iPad 主屏幕创建带萌犬图标的独立全屏 App，无浏览器地址栏、永不过期。
 */
function uuid(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID().toUpperCase();
  return 'XXXXXXXX-XXXX-4XXX-YXXX-XXXXXXXXXXXX'.replace(/[XY]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'X' ? r : (r & 0x3) | 0x8;
    return v.toString(16).toUpperCase();
  });
}

async function fetchIconAsBase64(url: string): Promise<string> {
  const res = await fetch(url);
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = String(reader.result || '');
      const base64 = dataUrl.split(',')[1] || '';
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function generateIosMobileConfig(targetUrl: string): Promise<string> {
  const iconBase64 = await fetchIconAsBase64('./apple-touch-icon.png');
  const clipUuid = uuid();
  const rootUuid = uuid();
  const safeUrl = escapeXml(targetUrl);

  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>PayloadContent</key>
  <array>
    <dict>
      <key>FullScreen</key>
      <true/>
      <key>Icon</key>
      <data>${iconBase64}</data>
      <key>IgnoreManifestScope</key>
      <false/>
      <key>IsRemovable</key>
      <true/>
      <key>Label</key>
      <string>奶蛙刷刷乐</string>
      <key>PayloadDescription</key>
      <string>在主屏幕添加「奶蛙刷刷乐」全屏独立应用图标</string>
      <key>PayloadDisplayName</key>
      <string>奶蛙刷刷乐</string>
      <key>PayloadIdentifier</key>
      <string>com.pathology.shua.webclip.${clipUuid}</string>
      <key>PayloadType</key>
      <string>com.apple.webClip.managed</string>
      <key>PayloadUUID</key>
      <string>${clipUuid}</string>
      <key>PayloadVersion</key>
      <integer>1</integer>
      <key>Precomposed</key>
      <true/>
      <key>URL</key>
      <string>${safeUrl}</string>
    </dict>
  </array>
  <key>PayloadDescription</key>
  <string>安装「奶蛙刷刷乐」iOS 桌面独立版（全屏无地址栏、支持离线刷题）</string>
  <key>PayloadDisplayName</key>
  <string>奶蛙刷刷乐 (iOS 桌面版)</string>
  <key>PayloadIdentifier</key>
  <string>com.pathology.shua.profile.${rootUuid}</string>
  <key>PayloadOrganization</key>
  <string>奶蛙刷刷乐</string>
  <key>PayloadRemovalDisallowed</key>
  <false/>
  <key>PayloadType</key>
  <string>Configuration</string>
  <key>PayloadUUID</key>
  <string>${rootUuid}</string>
  <key>PayloadVersion</key>
  <integer>1</integer>
</dict>
</plist>`;
}

export async function downloadIosMobileConfig(targetUrl: string): Promise<void> {
  const xml = await generateIosMobileConfig(targetUrl);
  const blob = new Blob([xml], { type: 'application/x-apple-aspen-config' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = '奶蛙刷刷乐-iOS桌面版.mobileconfig';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export type DetectedOS = 'ios' | 'android' | 'windows' | 'macos' | 'other';

export function detectDeviceOS(): DetectedOS {
  if (typeof navigator === 'undefined') return 'other';
  const ua = navigator.userAgent || '';
  if (/iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
    return 'ios';
  }
  if (/Android/i.test(ua)) return 'android';
  if (/Windows/i.test(ua)) return 'windows';
  if (/Macintosh|Mac OS/i.test(ua)) return 'macos';
  return 'other';
}
