export default function Ringkasan({ totalItem, totalUang }) {
  return (
    <div style={{ padding: '10px', backgroundColor: '#f0f0f0', marginBottom: '15px' }}>
      <strong>Total data tercatat: {totalItem} pengeluaran</strong>
      <br />
      <strong>Total pengeluaran: Rp {totalUang.toLocaleString('id-ID')}</strong>
    </div>
  )
}