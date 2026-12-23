import React,{useEffect,useRef,useState} from 'react';
import { topics, coachReply, localIntent, modelAvailability, createCoachModel, classifyWithModel } from './coaching';

export default function Coach({lesson=null,stage=0,revealed=false,answers={},embedded=false}){
  const [open,setOpen]=useState(!embedded);
  const [question,setQuestion]=useState('');
  const [messages,setMessages]=useState([]);
  const [status,setStatus]=useState('checking');
  const [working,setWorking]=useState(false);
  const [progress,setProgress]=useState(0);
  const session=useRef(null);
  const controller=useRef(null);
  const generation=useRef(0);
  useEffect(()=>{
    let alive=true;
    modelAvailability().then(v=>{if(alive)setStatus(v);});
    return()=>{alive=false;generation.current++;controller.current?.abort();session.current?.destroy?.();session.current=null;};
  },[]);
  // Clear stale stage-specific guidance when the case advances.
  useEffect(()=>{generation.current++;setMessages([]);setQuestion('');setWorking(false);},[lesson?.id,stage,revealed]);
  async function enable(){
    if(working||session.current)return;
    setWorking(true);setProgress(0);setStatus('loading');
    const abort=new AbortController();controller.current=abort;
    try{
      const result=await createCoachModel(globalThis.LanguageModel,setProgress,abort.signal);
      if(abort.signal.aborted){result.destroy?.();return;}
      session.current=result;setStatus('enabled');
    }catch{if(!abort.signal.aborted)setStatus('unavailable');}
    finally{if(!abort.signal.aborted)setWorking(false);}
  }
  function disable(){
    generation.current++;
    controller.current?.abort();session.current?.destroy?.();session.current=null;
    setWorking(false);setStatus('available');setProgress(0);
  }
  async function ask(text,intent){
    if(working||!text.trim())return;
    const id=++generation.current;
    setQuestion('');setWorking(true);
    const local=intent??localIntent(text);
    let selected=local;
    let useAI=false;
    if(!intent&&session.current){const r=await classifyWithModel(session.current,text,controller.current?.signal);selected=r.intent;useAI=r.usedAI;}
    if(id!==generation.current)return;
    setMessages(old=>[...old.slice(-7),{question:text.slice(0,240),answer:coachReply(selected,{lesson,stage,revealed,answers,question:text}),mode:useAI?'On-device AI assisted':'Reviewed guidance'}]);
    setWorking(false);
  }
  const canEnable=['available','downloadable','downloading'].includes(status);
  const inputId=embedded?'case-coach-question':'coach-question';
  return <section className="coach" aria-label="Coach">
    {embedded&&<button type="button" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?'Hide coach':'Ask the coach'}</button>}
    {open&&<>
      <p>Pick a question or type your own. The coach only gives prepared guidance about the cases. Don't type passwords or details of a real incident.</p>
      <div className="actions">{topics.map(t=><button type="button" key={t.id} disabled={working} onClick={()=>ask(t.label,t.id)}>{t.label}</button>)}</div>
      {messages.length>0&&<div className="messages" aria-live="polite">{messages.map((m,i)=><div key={i}><p><b>{m.question}</b></p><p>{m.answer}</p></div>)}</div>}
      <form onSubmit={e=>{e.preventDefault();ask(question);}}>
        <label htmlFor={inputId}>Your question</label>
        <div className="answer-row"><input id={inputId} value={question} onChange={e=>setQuestion(e.target.value)} maxLength={240} autoComplete="off"/><button className="primary" disabled={!question.trim()||working} type="submit">{working?'Working':'Ask'}</button></div>
      </form>
      {(canEnable||status==='enabled'||status==='loading')&&<div className="actions">
        {canEnable&&<button type="button" disabled={working} onClick={enable}>Use this browser's AI to understand questions</button>}
        {status==='enabled'&&<button type="button" onClick={disable}>Stop using browser AI</button>}
        {status==='loading'&&<><button type="button" onClick={disable}>Cancel</button><span role="status">Preparing browser AI: {progress}%</span></>}
        {canEnable&&<span className="quiet">It runs on this device and may download a model first.</span>}
      </div>}
    </>}
  </section>;
}
