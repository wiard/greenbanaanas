export default function PortalEmbed({ url, title }) {
  return (
    <div style={{ height: 'calc(100vh - 90px)', width: '100%' }}>
      <iframe src={url} title={title} style={{ width: '100%', height: '100%', border: 'none', background: '#0a0a0a' }} />
    </div>
  );
}
