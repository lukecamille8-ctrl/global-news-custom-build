export default function Loading() {
  return (
    <main style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
      <div className="spinner" aria-label="Loading" />
      <style>{`.spinner{width:40px;height:40px;border:4px solid #e5e7eb;border-top-color:#2563eb;border-radius:50%;animation:spin 1s linear infinite;margin:0 auto} @keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </main>
  )
}
