import { useState } from 'react';
import { Options } from '../components/Question.jsx';
import { L, allQuestions, setNumbers } from '../lib.js';
import { GuideCards } from './Guide.jsx';
import { record, summary } from '../tracker.js';
import { currentUser } from '../users.js';
import './Home.css';

const num = (n) => n.toLocaleString('en-US');

export default function Home({ bank }) {
    const questions = allQuestions(bank);
    const sets = bank.categories.reduce((n, c) => n + setNumbers(c.questions).length, 0);
    const topics = new Set(questions.map((q) => q.subject + '/' + q.topic)).size;

    return (
        <main className='home'>
            <section className='hero'>
                <div className='wrap hero-grid'>
                    <div>
                        <h1>MCQ Test</h1>
                        <p className='lead'>Practise for job exams: sit a model test, study by subject, or read a learning guide.</p>
                        <p className='actions'>
                            <a
                                className='btn big'
                                href='#exams'
                                onClick={(e) => {
                                    e.preventDefault(); // the hash is used for routing
                                    document.getElementById('exams').scrollIntoView();
                                }}>
                                Choose your exam
                            </a>
                        </p>
                        <dl className='stats'>
                            <div>
                                <dt>Questions</dt>
                                <dd>{num(questions.length)}</dd>
                            </div>
                            <div>
                                <dt>Model tests</dt>
                                <dd>{num(sets)}</dd>
                            </div>
                            <div>
                                <dt>Topics</dt>
                                <dd>{num(topics)}</dd>
                            </div>
                            <div>
                                <dt>Guides</dt>
                                <dd>{bank.guides.length}</dd>
                            </div>
                        </dl>
                    </div>
                    <Warmup
                        categories={bank.categories}
                        subjects={bank.subjects}
                    />
                </div>
            </section>

            <section
                className='wrap'
                id='exams'>
                <h2 className='sec'>Exams</h2>
                <div className='cards'>
                    {bank.categories.map((c) => (
                        <CategoryCard
                            key={c.id}
                            cat={c}
                        />
                    ))}
                </div>
            </section>

            <section className='wrap'>
                <h2 className='sec'>
                    Subjects<span>questions from every exam</span>
                </h2>
                <div className='tiles'>
                    {bank.subjects.map((s) => {
                        const n = questions.filter((q) => q.subject === s.id).length;
                        return (
                            <a
                                className='tile'
                                data-subject={s.id}
                                key={s.id}
                                href={`#/subject/${s.id}`}>
                                <b>{s.name}</b>
                                <span>{s.description}</span>
                                <small>{n ? `${num(n)} questions` : 'No questions yet'}</small>
                            </a>
                        );
                    })}
                </div>
            </section>

            <section className='wrap'>
                <h2 className='sec'>
                    Learning guides<span>lessons to read, no MCQ</span>
                </h2>
                <GuideCards guides={bank.guides} />
            </section>
        </main>
    );
}

function CategoryCard({ cat }) {
    const count = cat.questions.length;
    const sets = setNumbers(cat.questions).length;
    return (
        <article className='card'>
            <h3>{cat.name}</h3>
            <p className='sub'>{cat.description}</p>
            <p className='meta'>
                {count ? (
                    <>
                        <b>{num(count)}</b> questions{sets ? `, ${sets} model ${sets > 1 ? 'tests' : 'test'}` : ''}
                    </>
                ) : (
                    'No questions yet'
                )}
            </p>
            {count > 0 && (
                <p className='actions'>
                    {sets > 0 && (
                        <a
                            className='btn'
                            href={`#/${cat.id}/test`}>
                            Model test
                        </a>
                    )}
                    {sets > 0 && (
                        <a
                            className='btn ghost'
                            href={`#/${cat.id}/reading`}>
                            Reading MCQ
                        </a>
                    )}
                    <a
                        className='btn ghost'
                        href={`#/${cat.id}/study`}>
                        Topic-wise study
                    </a>
                </p>
            )}
        </article>
    );
}

const randomItem = (list, not) => {
    const pool = list.length > 1 ? list.filter((x) => x !== not) : list;
    return pool[Math.floor(Math.random() * pool.length)];
};

const warmable = (list) => list.filter((q) => q.options && !q.image);

// one random question from the chosen category and subject (or all), answerable right on the home page
function Warmup({ categories, subjects }) {
    const choices = categories.filter((c) => warmable(c.questions).length);
    const poolOf = (cat, subject) =>
        warmable(choices.filter((c) => !cat || c.id === cat).flatMap((c) => c.questions)).filter((q) => !subject || q.subject === subject);
    const [catId, setCatId] = useState('');
    const [subjectId, setSubjectId] = useState('');
    const [item, setItem] = useState(() => randomItem(poolOf('', '')));
    const [picked, setPicked] = useState();
    const [stats, setStats] = useState(() => summary());
    if (!item) return null;
    const answered = picked !== undefined;
    const inCategory = poolOf(catId, '');
    const available = subjects.filter((x) => inCategory.some((q) => q.subject === x.id));
    const show = (cat, subject) => {
        // a subject the new category does not have falls back to all subjects
        const keep = poolOf(cat, subject).length ? subject : '';
        setCatId(cat);
        setSubjectId(keep);
        setItem(randomItem(poolOf(cat, keep), item));
        setPicked(undefined);
    };
    const card = (
        <div className={'q warm' + (answered ? ' done ' + (picked === item.answer ? 'ok' : 'no') : '')}>
            <p className='tp'>Warm-up question · {item.topic}</p>
            <p className='qt'>{item.q}</p>
            <Options
                item={item}
                name='warmup'
                number={1}
                picked={picked}
                reveal={answered}
                onPick={(j) => {
                    if (answered) return;
                    setPicked(j);
                    record(item, j === item.answer);
                    setStats(summary());
                }}
            />
            <div className='warm-foot'>
                <p
                    className='verdict'
                    aria-live='polite'>
                    {!answered && 'Choose an option to check your answer.'}
                    {answered && item.unverified && '(উত্তরটি যাচাই করা যায়নি) '}
                    {answered && (
                        <>
                            <b className={picked === item.answer ? 'ok' : 'no'}>{picked === item.answer ? 'Correct.' : 'Wrong.'}</b> Answer: {L[item.answer]}. {item.explanation}
                        </>
                    )}
                </p>
                <button
                    className='btn ghost'
                    type='button'
                    onClick={() => show(catId, subjectId)}>
                    Another question
                </button>
            </div>
        </div>
    );
    return (
        <div>
            <div className='pick'>
                <label htmlFor='warmCat'>Category</label>
                <select
                    id='warmCat'
                    value={catId}
                    onChange={(e) => show(e.target.value, subjectId)}>
                    <option value=''>All categories</option>
                    {choices.map((c) => (
                        <option
                            key={c.id}
                            value={c.id}>
                            {c.name}
                        </option>
                    ))}
                </select>
                <label htmlFor='warmSubject'>Subject</label>
                <select
                    id='warmSubject'
                    value={subjectId}
                    onChange={(e) => show(catId, e.target.value)}>
                    <option value=''>All subjects</option>
                    {available.map((x) => (
                        <option
                            key={x.id}
                            value={x.id}>
                            {x.name}
                        </option>
                    ))}
                </select>
            </div>
            {card}
            <p className='tracked'>
                <span>
                    {currentUser() && <b>{currentUser()}: </b>}
                    Warm-up questions tried: <b>{stats.total}</b>, right: <b>{stats.right}</b>, wrong: <b>{stats.wrong}</b>
                </span>
                <a href='#/progress'>{stats.total > 0 ? 'Take a test on them' : currentUser() ? 'Open my dashboard' : 'Set your name'}</a>
            </p>
        </div>
    );
}
