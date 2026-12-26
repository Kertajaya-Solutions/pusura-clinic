'use client';
import { useState, type FormEvent } from 'react';
import { LESSON, MODULES, PASS_MARK, QUIZ, STAFF } from '../../lib/data.ts';
import { grade, submitQuiz } from '../../lib/logic.ts';
import { useDemo } from '../../lib/store.ts';
import { Icon } from '../icons.tsx';
import { Alert, Badge, day, useAction } from '../ui.tsx';

const me = STAFF[0];

export default function Lms() {
  const state = useDemo();
  const { run, message } = useAction();
  const [view, setView] = useState<'list' | 'lesson' | 'quiz'>('list');
  const [answers, setAnswers] = useState<number[]>([]);
  const [failed, setFailed] = useState<number | null>(null);
  const passed = state.passed[me.id];

  function submit(e: FormEvent) {
    e.preventDefault();
    const result = grade(answers);
    if (!result.pass) return setFailed(result.score);
    if (run((s) => submitQuiz(s, me.id, answers))) setView('list');
  }

  return (
    <>
      <h1>Onboarding apotek</h1>
      <p className="muted">{me.name} · {me.branch}</p>
      {message}
      {view === 'list' && passed && (
        <section className="card certificate">
          <p>Sertifikat (Contoh)</p>
          <h2>{me.name}</h2>
          <p>telah lulus modul</p>
          <h3>{MODULES[0].title}</h3>
          <p>Nilai {passed.score} · {day(passed.date)}</p>
          <button className="primary no-print" onClick={() => window.print()}><Icon name="printer" /> Cetak sertifikat</button>
        </section>
      )}
      {view === 'list' && (
        <ul className="list card no-print">
          {MODULES.map((m, i) => (
            <li key={m.title} className="row between">
              <span>
                <strong>{m.title}</strong><br />
                {i === 0 && passed ? <Badge tone="ok" icon="check">Selesai</Badge>
                  : <Badge icon={m.open ? 'dot' : 'lock'}>{m.open ? 'Belum selesai' : 'Belum dibuka'}</Badge>}
              </span>
              {m.open && <button className={passed ? '' : 'primary'} onClick={() => setView('lesson')}>{passed ? 'Baca lagi' : 'Mulai belajar'}</button>}
            </li>
          ))}
        </ul>
      )}
      {view === 'lesson' && (
        <article className="card">
          <h2>{MODULES[0].title}</h2>
          <ol>{LESSON.map((l) => <li key={l}>{l}</li>)}</ol>
          <div className="row between">
            <button onClick={() => setView('list')}>Kembali</button>
            <button className="primary" onClick={() => { setAnswers([]); setFailed(null); setView('quiz'); }}>Kerjakan kuis</button>
          </div>
        </article>
      )}
      {view === 'quiz' && (
        <form className="card" onSubmit={submit}>
          <h2>Kuis (Contoh)</h2>
          <p>Nilai lulus: {PASS_MARK}. Kuis bisa diulang.</p>
          {QUIZ.map((q, i) => (
            <fieldset key={q.q}>
              <legend>{i + 1}. {q.q}</legend>
              {q.options.map((o, j) => (
                <label className="check" key={o}>
                  <input required type="radio" name={`q${i}`} checked={answers[i] === j}
                    onChange={() => { const next = [...answers]; next[i] = j; setAnswers(next); setFailed(null); }} />
                  {o}
                </label>
              ))}
            </fieldset>
          ))}
          {failed !== null && <Alert tone="warn" icon="x" live="alert">Nilai {failed}, belum lulus. Baca materi lagi lalu ubah jawaban.</Alert>}
          <div className="row between">
            <button type="button" onClick={() => setView('lesson')}>Baca materi</button>
            <button className="primary">Kirim jawaban</button>
          </div>
        </form>
      )}
    </>
  );
}
