'use client';
import { useState, type FormEvent } from 'react';
import { LESSON, MODULES, PASS_MARK, QUIZ, STAFF } from '../../lib/data.ts';
import { grade, submitQuiz } from '../../lib/logic.ts';
import { useDemo, useReady } from '../../lib/store.ts';
import { Icon } from '../icons.tsx';
import { Sura } from '../sura.tsx';
import { Alert, Badge, day, useAction } from '../ui.tsx';

const me = STAFF[0];

const STEPS = [['lesson', 'Materi'], ['quiz', 'Kuis'], ['done', 'Sertifikat']] as const;

export default function Lms() {
  const state = useDemo();
  const ready = useReady();
  const { run, message } = useAction();
  const [view, setView] = useState<'start' | 'lesson' | 'quiz'>('start');
  const [answers, setAnswers] = useState<number[]>([]);
  // the answers as last handed in: a question shows right or wrong only while its answer is still that one
  const [checked, setChecked] = useState<{ answers: number[]; score: number } | null>(null);
  const passed = state.passed[me.id];
  const step = view === 'start' ? (passed ? 'done' : null) : view;
  const go = (next: typeof view) => { setView(next); window.scrollTo(0, 0); };

  function submit(e: FormEvent) {
    e.preventDefault();
    const result = grade(answers);
    if (!result.pass) return setChecked({ answers: [...answers], score: result.score });
    if (run((s) => submitQuiz(s, me.id, answers))) go('start');
  }

  return (
    <>
      <div className="screen-head no-print">
        <div>
          <h1>Onboarding apotek</h1>
          <p className="muted">{me.name}, cabang {me.branch}</p>
        </div>
      </div>
      {message}
      {!ready ? <p className="muted">Memuat pelatihan…</p> : (
        <div className="course">
          <div className="course-main">
            {view === 'start' && !passed && (
              <section className="panel">
                <h2>{MODULES[0].title}</h2>
                <p>Baca {LESSON.length} langkah, lalu jawab {QUIZ.length} soal. Nilai lulus {PASS_MARK}.</p>
                <div className="next"><button className="primary" onClick={() => go('lesson')}>Mulai belajar</button></div>
              </section>
            )}
            {view === 'start' && passed && (
              <>
                <div className="celebrate no-print">
                  <Sura pose="cheer" size={112} />
                  <p>Selesai. Sertifikat Anda sudah siap.</p>
                </div>
                <section className="certificate">
                  <img src="/logo-pusura.png" alt="Klinik Pusura" width={350} height={80} />
                  <h2>Sertifikat (Contoh)</h2>
                  <p>diberikan kepada</p>
                  <p className="certificate-name">{me.name}</p>
                  <p>telah lulus modul</p>
                  <p className="certificate-module">{MODULES[0].title}</p>
                  <dl>
                    <div><dt>Nilai</dt><dd>{passed.score}</dd></div>
                    <div><dt>Tanggal</dt><dd>{day(passed.date)}</dd></div>
                  </dl>
                </section>
                <div className="next no-print">
                  <button onClick={() => go('lesson')}>Baca lagi</button>
                  <button className="primary" onClick={() => window.print()}><Icon name="printer" /> Cetak sertifikat</button>
                </div>
              </>
            )}
            {view === 'lesson' && (
              <article className="panel">
                <h2>{MODULES[0].title}</h2>
                <ol className="lesson">{LESSON.map((l) => <li key={l}>{l}</li>)}</ol>
                <div className="next">
                  <button onClick={() => go('start')}>Kembali</button>
                  <button className="primary" onClick={() => { setAnswers([]); setChecked(null); go('quiz'); }}>Kerjakan kuis</button>
                </div>
              </article>
            )}
            {view === 'quiz' && (
              <form className="panel" onSubmit={submit}>
                <h2>Kuis (Contoh)</h2>
                <p>Nilai lulus: {PASS_MARK}. Kuis bisa diulang.</p>
                {QUIZ.map((q, i) => (
                  <fieldset key={q.q}>
                    <legend>{i + 1}. {q.q}</legend>
                    {q.options.map((o, j) => {
                      const mark = answers[i] === j && checked?.answers[i] === j ? (j === q.answer ? 'right' : 'wrong') : '';
                      return (
                        <label className={`option ${mark}`} key={o}>
                          <input required type="radio" name={`q${i}`} checked={answers[i] === j}
                            onChange={() => { const next = [...answers]; next[i] = j; setAnswers(next); }} />
                          <span>{o}</span>
                          <span className="mark">{mark && <><Icon name={mark === 'right' ? 'check' : 'x'} /> {mark === 'right' ? 'Benar' : 'Salah'}</>}</span>
                        </label>
                      );
                    })}
                  </fieldset>
                ))}
                {checked && <Alert tone="warn" icon="x" live="alert">Nilai {checked.score}, belum lulus. Baca materi lagi lalu ubah jawaban.</Alert>}
                <div className="next">
                  <button type="button" onClick={() => go('lesson')}>Baca materi</button>
                  <button className="primary">Kirim jawaban</button>
                </div>
              </form>
            )}
          </div>
          <aside className="outline no-print" aria-label="Daftar modul">
            <h2>Daftar modul</h2>
            <ol>
              {MODULES.map((m, i) => (
                <li key={m.title}>
                  <strong>{m.title}</strong>
                  {i === 0 && passed ? <Badge tone="ok" icon="check">Selesai</Badge>
                    : <Badge icon={m.open ? 'dot' : 'lock'}>{m.open ? 'Belum selesai' : 'Belum dibuka'}</Badge>}
                  {i === 0 && (
                    <ol className="steps-in">
                      {STEPS.map(([key, text]) => <li key={key} aria-current={step === key ? 'step' : undefined}>{text}</li>)}
                    </ol>
                  )}
                </li>
              ))}
            </ol>
          </aside>
        </div>
      )}
    </>
  );
}
