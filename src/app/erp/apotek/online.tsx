'use client';
import { useState } from 'react';
import type { Order } from '../../../lib/data.ts';
import { decideOrder, medicine, orderConflicts } from '../../../lib/logic.ts';
import { useArrivals, useDemo } from '../../../lib/store.ts';
import { Alert, Allergies, Status, useAction } from '../../ui.tsx';
import { deliveryText } from '../../toko/shared.tsx';
import { AskAllergy } from './ask.tsx';

export function OnlineOrders() {
  const state = useDemo();
  const waiting = state.orders.filter((o) => o.status === 'Menunggu apoteker');
  const arrived = useArrivals(waiting.map((o) => o.no));
  return (
    <section className="online">
      <h2>Pesanan online ({waiting.length})</h2>
      {!waiting.length && <p className="muted">Tidak ada pesanan yang menunggu apoteker.</p>}
      <div className="grid">
        {waiting.toReversed().map((o) => <Decision key={o.no} order={o} fresh={arrived.has(o.no)} />)}
      </div>
    </section>
  );
}

function Decision({ order, fresh }: { order: Order; fresh: boolean }) {
  const state = useDemo();
  const { run, message } = useAction();
  const [reason, setReason] = useState('');
  const conflicts = orderConflicts(state, order);
  const patient = state.patients.find((p) => p.id === order.patientId);
  return (
    <article className={fresh ? 'card arrived' : 'card'}>
      <div>
      <div className="row between"><h3>{order.name}</h3><Status value={order.status} /></div>
      <p className="muted"><span className="num">{order.no}</span>, {order.rx?.source === 'Dokter' ? 'resep dokter Pusura' : 'resep diunggah (simulasi)'}</p>
      <Allergies list={patient?.allergies ?? null} />
      {conflicts.length > 0 && <Alert tone="danger" icon="block">{conflicts.join(', ')} bertentangan dengan alergi pasien.</Alert>}
      <ul className="list">{order.items.map((i) => <li key={i.medId}><strong>{medicine(i.medId).name}</strong> × {i.qty}</li>)}</ul>
      <p>{deliveryText(order.delivery)}</p>
      </div>
      <div>
      {patient && patient.allergies === null && <AskAllergy patientId={patient.id} name={order.name} />}
      <label>Alasan bila ditolak<input maxLength={160} value={reason} onChange={(e) => setReason(e.target.value)} /></label>
      {message}
      <div className="row">
        <button onClick={() => run((s) => decideOrder(s, order.no, true))} aria-label={`Setujui ${order.no}`}>Setujui</button>
        <button onClick={() => run((s) => decideOrder(s, order.no, false, reason))} aria-label={`Tolak ${order.no}`}>Tolak</button>
      </div>
      </div>
    </article>
  );
}
