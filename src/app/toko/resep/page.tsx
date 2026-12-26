'use client';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { DOCTORS } from '../../../lib/data.ts';
import { medicine, orderRx, SAMPLE_RX } from '../../../lib/logic.ts';
import { useDemo } from '../../../lib/store.ts';
import { Alert, useAction } from '../../ui.tsx';
import { DeliveryFields, PICKUP, ShopNav } from '../shared.tsx';

export default function Resep() {
  const state = useDemo();
  const { run, message } = useAction();
  const [patientId, setPatient] = useState('');
  const [source, setSource] = useState('');
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [delivery, setDelivery] = useState(PICKUP);
  const [placed, setPlaced] = useState('');

  const visits = state.visits.filter((v) => v.patientId === patientId && v.status === 'Menunggu obat');
  const visit = visits.find((v) => v.id === source);
  const lines = source === 'unggah' ? SAMPLE_RX : visit?.rx ?? [];
  const qtyOf = (medId: string, max: number) => quantities[medId] ?? max;
  const reset = () => { setSource(''); setQuantities({}); setPlaced(''); };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    let no = '';
    const items = lines.map((r) => ({ medId: r.medId, qty: qtyOf(r.medId, r.qty) }));
    const rx = source === 'unggah' ? { source: 'Unggah' as const } : { source: 'Dokter' as const, visitId: source };
    if (run((s) => { const r = orderRx(s, { patientId, rx, items, delivery }); no = r.order.no; return r.state; })) { setSource(''); setQuantities({}); setPlaced(no); }
  };

  return (
    <>
      <h1 className="page-title">Tebus resep</h1>
      <p className="note">Apoteker memeriksa setiap resep sebelum obat bisa diambil atau dikirim.</p>
      <ShopNav />
      <ol className="flow">
        <li className="tone-green"><h2>Pilih resep</h2><p>Resep dari dokter Pusura, atau unggah resep (simulasi).</p></li>
        <li className="tone-orange"><h2>Apoteker memeriksa</h2><p>Obat, jumlah, dan alergi dicek dulu.</p></li>
        <li className="tone-blue"><h2>Ambil atau diantar</h2><p>Di cabang pilihan Anda, atau ke alamat Anda.</p></li>
      </ol>
      <form className="form" onSubmit={submit}>
        <label>Masuk sebagai pasien contoh
          <select value={patientId} onChange={(e) => { setPatient(e.target.value); reset(); }}>
            <option value="">Pilih pasien</option>
            {state.patients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </label>
        {patientId && (
          <fieldset>
            <legend>Resep</legend>
            {visits.map((v) => (
              <label className="check" key={v.id}>
                <input type="radio" name="resep" checked={source === v.id} onChange={() => { setSource(v.id); setQuantities({}); setPlaced(''); }} />
                Resep dari {DOCTORS.find((d) => d.id === v.doctorId)!.name}
              </label>
            ))}
            {!visits.length && <p className="muted">Belum ada resep dari dokter Pusura yang menunggu.</p>}
            <label className="check"><input type="radio" name="resep" checked={source === 'unggah'} onChange={() => { setSource('unggah'); setQuantities({}); setPlaced(''); }} /> Unggah resep (simulasi)</label>
          </fieldset>
        )}
        {source === 'unggah' && <p className="sample-rx">Gambar contoh resep dipakai. Tidak ada berkas asli yang diambil dari perangkat Anda.</p>}
        {lines.length > 0 && (
          <>
            {lines.map((r) => (
              <label key={r.medId}>{medicine(r.medId).name}, jumlah (paling banyak {r.qty})
                <input className="num" type="number" min={0} max={r.qty} step={1} value={qtyOf(r.medId, r.qty)} onChange={(e) => setQuantities({ ...quantities, [r.medId]: Math.trunc(Number(e.target.value)) })} />
              </label>
            ))}
            <DeliveryFields value={delivery} onChange={setDelivery} />
            <p>Pembayaran: Simulasi, setelah apoteker menyetujui.</p>
            <button className="primary">Kirim ke apoteker</button>
          </>
        )}
        {message}
      </form>
      {placed && <Alert tone="ok" live="status">Pesanan {placed} menunggu apoteker. <Link href="/toko/pesanan/">Lihat status</Link></Alert>}
    </>
  );
}
