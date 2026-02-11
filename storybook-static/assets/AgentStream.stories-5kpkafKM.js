import{j as e,c as p}from"./cn-B2basOrb.js";import{r as l}from"./iframe-BOPWtB8I.js";import{B as u}from"./Badge-rM03HCIj.js";import{A as U}from"./Avatar-BvWmZ9tu.js";import{B as w}from"./Button-qO55PykB.js";import{a as X}from"./SpecChecklist-DGuW2M3Z.js";import{C as Y}from"./clock-EOyvPQjs.js";import{C as ee}from"./chevron-down-atK2gpCn.js";import{C as te}from"./chevron-up-CN8KCsqn.js";import{c as E}from"./createLucideIcon-bxHlAGR8.js";import{L as D}from"./loader-circle-DreQ49VD.js";import{E as ne}from"./external-link-DkV9_qkR.js";import{C as M}from"./circle-alert-CSuNM5Ux.js";import{C as O}from"./circle-check-CCdiWj4A.js";import{Z as se}from"./zap-CGQfLm5o.js";import"./preload-helper-PPVm8Dsz.js";import"./index-D0ndif8a.js";import"./index-EV0tX0QG.js";import"./index-Cw2uVp6n.js";import"./index-Cuxsix0n.js";const ae=[["rect",{x:"14",y:"3",width:"5",height:"18",rx:"1",key:"kaeet6"}],["rect",{x:"5",y:"3",width:"5",height:"18",rx:"1",key:"1wsw3u"}]],B=E("pause",ae);const re=[["path",{d:"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",key:"10ikf1"}]],oe=E("play",re);const ie=[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",key:"afitv7"}]],ce=E("square",ie);const le=[["path",{d:"M12 19h8",key:"baeox8"}],["path",{d:"m4 17 6-6-6-6",key:"1yngyt"}]],W=E("terminal",le),q=l.forwardRef(({className:i,agent:o,runId:s,spec:a,status:n,events:r,startedAt:d,autoScroll:f=!0,collapsed:c=!1,onToggleCollapse:P,onPauseResume:h,onStop:F,onViewFull:V,...Z},H)=>{const v=l.useRef(null);l.useEffect(()=>{f&&v.current&&!c&&(v.current.scrollTop=v.current.scrollHeight)},[r,f,c]);const z=t=>new Date(t).toLocaleTimeString("en-US",{hour:"2-digit",minute:"2-digit",second:"2-digit"}),[_,G]=l.useState(()=>Date.now());l.useEffect(()=>{const t=setInterval(()=>G(Date.now()),1e3);return()=>clearInterval(t)},[]);const J=t=>{const $=_-t,R=Math.floor($/1e3),y=Math.floor(R/60),L=Math.floor(y/60);return L>0?`${L}h ${y%60}m`:y>0?`${y}m ${R%60}s`:`${R}s`},K=()=>{switch(n){case"running":return e.jsxs(u,{variant:"info",size:"sm",className:"animate-pulse",children:[e.jsx(D,{className:"h-3 w-3 mr-1 animate-spin"}),"Running"]});case"paused":return e.jsxs(u,{variant:"warning",size:"sm",children:[e.jsx(B,{className:"h-3 w-3 mr-1"}),"Paused"]});case"completed":return e.jsxs(u,{variant:"success",size:"sm",children:[e.jsx(O,{className:"h-3 w-3 mr-1"}),"Completed"]});case"error":return e.jsxs(u,{variant:"danger",size:"sm",children:[e.jsx(M,{className:"h-3 w-3 mr-1"}),"Error"]});default:return e.jsx(u,{variant:"default",size:"sm",children:"Idle"})}},Q=t=>{switch(t){case"action":return e.jsx(se,{className:"h-3.5 w-3.5 text-accent-cyan"});case"result":return e.jsx(O,{className:"h-3.5 w-3.5 text-accent-green"});case"error":return e.jsx(M,{className:"h-3.5 w-3.5 text-status-error"});case"progress":return e.jsx(D,{className:"h-3.5 w-3.5 text-accent-cyan animate-spin"});default:return e.jsx(W,{className:"h-3.5 w-3.5 text-text-muted"})}};return e.jsxs("div",{ref:H,className:p("rounded-lg border border-border-subtle bg-nova-card overflow-hidden",n==="running"&&"border-accent-cyan/50",n==="error"&&"border-status-error/50",i),...Z,children:[e.jsxs("div",{className:p("flex items-center justify-between p-3 border-b border-border-subtle",P&&"cursor-pointer hover:bg-nova-hover"),onClick:P,children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx(U,{src:o.avatar,alt:o.name,fallback:o.name.slice(0,2),status:o.status==="processing"?"busy":o.status,size:"sm",speaking:n==="running"}),e.jsxs("div",{children:[e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("span",{className:"font-medium text-text-primary text-sm",children:o.name}),K()]}),a&&e.jsx("p",{className:"text-xs text-text-muted truncate max-w-[200px]",children:a.title})]})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[a&&n==="running"&&e.jsx(X,{completed:a.checklistCompleted,total:a.checklistTotal}),d&&n!=="idle"&&e.jsxs("span",{className:"flex items-center gap-1 text-xs text-text-muted",children:[e.jsx(Y,{className:"h-3 w-3"}),J(d)]}),P&&(c?e.jsx(ee,{className:"h-4 w-4 text-text-muted"}):e.jsx(te,{className:"h-4 w-4 text-text-muted"}))]})]}),!c&&e.jsxs(e.Fragment,{children:[e.jsxs("div",{ref:v,className:"h-64 overflow-y-auto p-3 font-mono text-xs bg-nova-bg",children:[r.length===0&&n==="idle"&&e.jsxs("div",{className:"flex flex-col items-center justify-center h-full text-text-muted",children:[e.jsx(W,{className:"h-8 w-8 mb-2"}),e.jsx("p",{children:"Waiting for agent to start..."})]}),r.map(t=>e.jsxs("div",{className:p("flex items-start gap-2 py-1",t.type==="error"&&"text-status-error"),children:[e.jsx("span",{className:"text-text-muted w-16 flex-shrink-0",children:z(t.timestamp)}),e.jsx("span",{className:"flex-shrink-0 mt-0.5",children:Q(t.type)}),e.jsxs("span",{className:p("flex-1",t.type==="error"?"text-status-error":t.type==="result"?"text-accent-green":"text-text-secondary"),children:[t.content,t.metadata?.file&&e.jsxs("span",{className:"text-text-muted ml-2",children:["(",t.metadata.file,t.metadata.line&&`:${t.metadata.line}`,")"]})]})]},t.id)),n==="running"&&e.jsxs("div",{className:"flex items-center gap-2 py-1 text-accent-cyan",children:[e.jsx("span",{className:"text-text-muted w-16",children:z(_)}),e.jsx(D,{className:"h-3.5 w-3.5 animate-spin"}),e.jsx("span",{className:"animate-pulse",children:"Processing..."})]})]}),e.jsxs("div",{className:"flex items-center justify-between p-2 border-t border-border-subtle bg-nova-card",children:[e.jsxs("span",{className:"text-xs text-text-muted font-mono",children:["run:",s.slice(0,8)]}),e.jsxs("div",{className:"flex items-center gap-2",children:[V&&e.jsxs(w,{variant:"ghost",size:"sm",onClick:V,children:[e.jsx(ne,{className:"h-3.5 w-3.5 mr-1"}),"Full View"]}),n==="running"&&h&&e.jsxs(w,{variant:"secondary",size:"sm",onClick:h,children:[e.jsx(B,{className:"h-3.5 w-3.5 mr-1"}),"Pause"]}),n==="paused"&&h&&e.jsxs(w,{variant:"secondary",size:"sm",onClick:h,children:[e.jsx(oe,{className:"h-3.5 w-3.5 mr-1"}),"Resume"]}),(n==="running"||n==="paused")&&F&&e.jsxs(w,{variant:"danger",size:"sm",onClick:F,children:[e.jsx(ce,{className:"h-3.5 w-3.5 mr-1"}),"Stop"]})]})]})]})]})});q.displayName="AgentStream";const T=({agentName:i,agentAvatar:o,status:s,progress:a,onClick:n,className:r})=>e.jsxs("div",{onClick:n,className:p("flex items-center gap-3 p-2 rounded-lg border border-border-subtle bg-nova-card hover:border-border-hover transition-colors cursor-pointer",s==="running"&&"border-accent-cyan/50",r),children:[e.jsx(U,{src:o,alt:i,fallback:i.slice(0,2),status:s==="running"?"busy":"online",size:"sm",speaking:s==="running"}),e.jsxs("div",{className:"flex-1 min-w-0",children:[e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("span",{className:"text-sm font-medium text-text-primary truncate",children:i}),s==="running"&&e.jsx(D,{className:"h-3 w-3 text-accent-cyan animate-spin"})]}),a&&e.jsxs("div",{className:"flex items-center gap-2 mt-0.5",children:[e.jsx("div",{className:"w-16 h-1 bg-nova-bg rounded-full overflow-hidden",children:e.jsx("div",{className:"h-full bg-accent-cyan",style:{width:`${a.completed/a.total*100}%`}})}),e.jsxs("span",{className:"text-xs text-text-muted",children:[a.completed,"/",a.total]})]})]})]});q.__docgenInfo={description:"",methods:[],displayName:"AgentStream",props:{agent:{required:!0,tsType:{name:"signature",type:"object",raw:`{
  id: string
  name: string
  avatar: string
  status: 'online' | 'busy' | 'processing'
}`,signature:{properties:[{key:"id",value:{name:"string",required:!0}},{key:"name",value:{name:"string",required:!0}},{key:"avatar",value:{name:"string",required:!0}},{key:"status",value:{name:"union",raw:"'online' | 'busy' | 'processing'",elements:[{name:"literal",value:"'online'"},{name:"literal",value:"'busy'"},{name:"literal",value:"'processing'"}],required:!0}}]}},description:"Agent information"},runId:{required:!0,tsType:{name:"string"},description:"Claude-flow run ID"},spec:{required:!1,tsType:{name:"signature",type:"object",raw:`{
  changeId: string
  title: string
  checklistCompleted: number
  checklistTotal: number
}`,signature:{properties:[{key:"changeId",value:{name:"string",required:!0}},{key:"title",value:{name:"string",required:!0}},{key:"checklistCompleted",value:{name:"number",required:!0}},{key:"checklistTotal",value:{name:"number",required:!0}}]}},description:"Spec being executed"},status:{required:!0,tsType:{name:"union",raw:"'idle' | 'running' | 'paused' | 'completed' | 'error'",elements:[{name:"literal",value:"'idle'"},{name:"literal",value:"'running'"},{name:"literal",value:"'paused'"},{name:"literal",value:"'completed'"},{name:"literal",value:"'error'"}]},description:"Stream status"},events:{required:!0,tsType:{name:"Array",elements:[{name:"StreamEvent"}],raw:"StreamEvent[]"},description:"Stream events"},startedAt:{required:!1,tsType:{name:"number"},description:"Started at timestamp"},autoScroll:{required:!1,tsType:{name:"boolean"},description:"Auto-scroll to bottom",defaultValue:{value:"true",computed:!1}},collapsed:{required:!1,tsType:{name:"boolean"},description:"Collapsed state",defaultValue:{value:"false",computed:!1}},onToggleCollapse:{required:!1,tsType:{name:"signature",type:"function",raw:"() => void",signature:{arguments:[],return:{name:"void"}}},description:"On toggle collapse"},onPauseResume:{required:!1,tsType:{name:"signature",type:"function",raw:"() => void",signature:{arguments:[],return:{name:"void"}}},description:"On pause/resume"},onStop:{required:!1,tsType:{name:"signature",type:"function",raw:"() => void",signature:{arguments:[],return:{name:"void"}}},description:"On stop"},onViewFull:{required:!1,tsType:{name:"signature",type:"function",raw:"() => void",signature:{arguments:[],return:{name:"void"}}},description:"On view full stream"}}};T.__docgenInfo={description:"",methods:[],displayName:"AgentStreamCompact",props:{agentName:{required:!0,tsType:{name:"string"},description:""},agentAvatar:{required:!0,tsType:{name:"string"},description:""},status:{required:!0,tsType:{name:"union",raw:"'idle' | 'running' | 'paused' | 'completed' | 'error'",elements:[{name:"literal",value:"'idle'"},{name:"literal",value:"'running'"},{name:"literal",value:"'paused'"},{name:"literal",value:"'completed'"},{name:"literal",value:"'error'"}]},description:""},progress:{required:!1,tsType:{name:"signature",type:"object",raw:"{ completed: number; total: number }",signature:{properties:[{key:"completed",value:{name:"number",required:!0}},{key:"total",value:{name:"number",required:!0}}]}},description:""},onClick:{required:!1,tsType:{name:"signature",type:"function",raw:"() => void",signature:{arguments:[],return:{name:"void"}}},description:""},className:{required:!1,tsType:{name:"string"},description:""}}};const Te={title:"Organisms/AgentStream",component:q,tags:["autodocs"],decorators:[i=>e.jsx("div",{className:"w-[500px]",children:e.jsx(i,{})})]},m={id:"friday-001",name:"Friday",avatar:"https://api.dicebear.com/7.x/bottts/svg?seed=friday",status:"processing"},g={changeId:"add-dark-mode",title:"Add Dark Mode to Settings",checklistCompleted:3,checklistTotal:8},x=[{id:"e1",timestamp:Date.now()-1e3*60*5,type:"info",content:"Starting task execution..."},{id:"e2",timestamp:Date.now()-1e3*60*4.5,type:"action",content:"Creating ThemeContext.tsx",metadata:{file:"src/contexts/ThemeContext.tsx"}},{id:"e3",timestamp:Date.now()-1e3*60*4,type:"result",content:"Created ThemeContext with light/dark modes"},{id:"e4",timestamp:Date.now()-1e3*60*3.5,type:"progress",content:"Checklist item 1/8 completed"},{id:"e5",timestamp:Date.now()-1e3*60*3,type:"action",content:"Updating globals.css with theme variables",metadata:{file:"src/styles/globals.css",line:45}},{id:"e6",timestamp:Date.now()-1e3*60*2.5,type:"result",content:"Added CSS custom properties for light and dark themes"},{id:"e7",timestamp:Date.now()-1e3*60*2,type:"progress",content:"Checklist item 2/8 completed"},{id:"e8",timestamp:Date.now()-1e3*60*1.5,type:"action",content:"Creating ToggleTheme component",metadata:{file:"src/components/ToggleTheme.tsx"}},{id:"e9",timestamp:Date.now()-1e3*60,type:"result",content:"Toggle component implemented with animation"},{id:"e10",timestamp:Date.now()-1e3*30,type:"progress",content:"Checklist item 3/8 completed"}],k={args:{agent:m,runId:"cf-run-abc123def456",spec:g,status:"running",events:x,startedAt:Date.now()-1e3*60*5,onPauseResume:()=>console.log("Pause"),onStop:()=>console.log("Stop"),onViewFull:()=>console.log("View full")}},b={args:{agent:m,runId:"cf-run-abc123def456",spec:{...g,checklistCompleted:5},status:"paused",events:x,startedAt:Date.now()-1e3*60*10,onPauseResume:()=>console.log("Resume"),onStop:()=>console.log("Stop")}},j={args:{agent:{...m,status:"online"},runId:"cf-run-abc123def456",spec:{...g,checklistCompleted:8},status:"completed",events:[...x,{id:"e11",timestamp:Date.now(),type:"result",content:"All checklist items completed successfully!"}],startedAt:Date.now()-1e3*60*15,onViewFull:()=>console.log("View full")}},S={args:{agent:m,runId:"cf-run-abc123def456",spec:g,status:"error",events:[...x.slice(0,5),{id:"e-error",timestamp:Date.now()-1e3*60,type:"error",content:"Failed to write file: Permission denied",metadata:{file:"src/styles/globals.css"}}],startedAt:Date.now()-1e3*60*5,onStop:()=>console.log("Stop")}},C={args:{agent:{...m,status:"online"},runId:"cf-run-pending",status:"idle",events:[],onViewFull:()=>console.log("View full")}},N={args:{agent:m,runId:"cf-run-abc123def456",spec:g,status:"running",events:x,startedAt:Date.now()-1e3*60*5,collapsed:!0,onToggleCollapse:()=>console.log("Toggle")}},A={render:()=>e.jsxs("div",{className:"space-y-2",children:[e.jsx(T,{agentName:"Friday",agentAvatar:"https://api.dicebear.com/7.x/bottts/svg?seed=friday",status:"running",progress:{completed:3,total:8},onClick:()=>console.log("Click Friday")}),e.jsx(T,{agentName:"Nova",agentAvatar:"https://api.dicebear.com/7.x/bottts/svg?seed=nova",status:"completed",progress:{completed:5,total:5},onClick:()=>console.log("Click Nova")}),e.jsx(T,{agentName:"Shuri",agentAvatar:"https://api.dicebear.com/7.x/bottts/svg?seed=shuri",status:"idle",onClick:()=>console.log("Click Shuri")})]})},I={render:()=>{const[i,o]=l.useState([{id:"e1",timestamp:Date.now(),type:"info",content:"Starting task execution..."}]),[s,a]=l.useState({completed:0,total:5});return l.useEffect(()=>{const n=["Analyzing codebase structure...","Creating component file...","Writing TypeScript interfaces...","Adding styles...","Running linter...","Component created successfully!"];let r=0;const d=setInterval(()=>{if(r>=n.length){clearInterval(d);return}const f={id:`e${Date.now()}`,timestamp:Date.now(),type:r===n.length-1?"result":r%2===0?"action":"progress",content:n[r]};o(c=>[...c,f]),r%2===1&&s.completed<s.total&&a(c=>({...c,completed:c.completed+1})),r++},1500);return()=>clearInterval(d)},[s.completed,s.total]),e.jsx(q,{agent:m,runId:"cf-run-live-demo",spec:{changeId:"demo-task",title:"Demo Live Execution",...s,checklistCompleted:s.completed,checklistTotal:s.total},status:s.completed===s.total?"completed":"running",events:i,startedAt:Date.now(),onPauseResume:()=>console.log("Pause"),onStop:()=>console.log("Stop")})}};k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`{
  args: {
    agent: mockAgent,
    runId: 'cf-run-abc123def456',
    spec: mockSpec,
    status: 'running',
    events: mockEvents,
    startedAt: Date.now() - 1000 * 60 * 5,
    onPauseResume: () => console.log('Pause'),
    onStop: () => console.log('Stop'),
    onViewFull: () => console.log('View full')
  }
}`,...k.parameters?.docs?.source}}};b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  args: {
    agent: mockAgent,
    runId: 'cf-run-abc123def456',
    spec: {
      ...mockSpec,
      checklistCompleted: 5
    },
    status: 'paused',
    events: mockEvents,
    startedAt: Date.now() - 1000 * 60 * 10,
    onPauseResume: () => console.log('Resume'),
    onStop: () => console.log('Stop')
  }
}`,...b.parameters?.docs?.source}}};j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
  args: {
    agent: {
      ...mockAgent,
      status: 'online' as const
    },
    runId: 'cf-run-abc123def456',
    spec: {
      ...mockSpec,
      checklistCompleted: 8
    },
    status: 'completed',
    events: [...mockEvents, {
      id: 'e11',
      timestamp: Date.now(),
      type: 'result',
      content: 'All checklist items completed successfully!'
    }],
    startedAt: Date.now() - 1000 * 60 * 15,
    onViewFull: () => console.log('View full')
  }
}`,...j.parameters?.docs?.source}}};S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  args: {
    agent: mockAgent,
    runId: 'cf-run-abc123def456',
    spec: mockSpec,
    status: 'error',
    events: [...mockEvents.slice(0, 5), {
      id: 'e-error',
      timestamp: Date.now() - 1000 * 60,
      type: 'error',
      content: 'Failed to write file: Permission denied',
      metadata: {
        file: 'src/styles/globals.css'
      }
    }],
    startedAt: Date.now() - 1000 * 60 * 5,
    onStop: () => console.log('Stop')
  }
}`,...S.parameters?.docs?.source}}};C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
  args: {
    agent: {
      ...mockAgent,
      status: 'online' as const
    },
    runId: 'cf-run-pending',
    status: 'idle',
    events: [],
    onViewFull: () => console.log('View full')
  }
}`,...C.parameters?.docs?.source}}};N.parameters={...N.parameters,docs:{...N.parameters?.docs,source:{originalSource:`{
  args: {
    agent: mockAgent,
    runId: 'cf-run-abc123def456',
    spec: mockSpec,
    status: 'running',
    events: mockEvents,
    startedAt: Date.now() - 1000 * 60 * 5,
    collapsed: true,
    onToggleCollapse: () => console.log('Toggle')
  }
}`,...N.parameters?.docs?.source}}};A.parameters={...A.parameters,docs:{...A.parameters?.docs,source:{originalSource:`{
  render: () => <div className="space-y-2">
      <AgentStreamCompact agentName="Friday" agentAvatar="https://api.dicebear.com/7.x/bottts/svg?seed=friday" status="running" progress={{
      completed: 3,
      total: 8
    }} onClick={() => console.log('Click Friday')} />
      <AgentStreamCompact agentName="Nova" agentAvatar="https://api.dicebear.com/7.x/bottts/svg?seed=nova" status="completed" progress={{
      completed: 5,
      total: 5
    }} onClick={() => console.log('Click Nova')} />
      <AgentStreamCompact agentName="Shuri" agentAvatar="https://api.dicebear.com/7.x/bottts/svg?seed=shuri" status="idle" onClick={() => console.log('Click Shuri')} />
    </div>
}`,...A.parameters?.docs?.source}}};I.parameters={...I.parameters,docs:{...I.parameters?.docs,source:{originalSource:`{
  render: () => {
    const [events, setEvents] = React.useState<StreamEvent[]>([{
      id: 'e1',
      timestamp: Date.now(),
      type: 'info',
      content: 'Starting task execution...'
    }]);
    const [progress, setProgress] = React.useState({
      completed: 0,
      total: 5
    });
    React.useEffect(() => {
      const actions = ['Analyzing codebase structure...', 'Creating component file...', 'Writing TypeScript interfaces...', 'Adding styles...', 'Running linter...', 'Component created successfully!'];
      let actionIndex = 0;
      const interval = setInterval(() => {
        if (actionIndex >= actions.length) {
          clearInterval(interval);
          return;
        }
        const newEvent: StreamEvent = {
          id: \`e\${Date.now()}\`,
          timestamp: Date.now(),
          type: actionIndex === actions.length - 1 ? 'result' : actionIndex % 2 === 0 ? 'action' : 'progress',
          content: actions[actionIndex]
        };
        setEvents(prev => [...prev, newEvent]);
        if (actionIndex % 2 === 1 && progress.completed < progress.total) {
          setProgress(prev => ({
            ...prev,
            completed: prev.completed + 1
          }));
        }
        actionIndex++;
      }, 1500);
      return () => clearInterval(interval);
    }, [progress.completed, progress.total]);
    return <AgentStream agent={mockAgent} runId="cf-run-live-demo" spec={{
      changeId: 'demo-task',
      title: 'Demo Live Execution',
      ...progress,
      checklistCompleted: progress.completed,
      checklistTotal: progress.total
    }} status={progress.completed === progress.total ? 'completed' : 'running'} events={events} startedAt={Date.now()} onPauseResume={() => console.log('Pause')} onStop={() => console.log('Stop')} />;
  }
}`,...I.parameters?.docs?.source}}};const Ee=["Running","Paused","Completed","WithError","Idle","Collapsed","CompactList","LiveStream"];export{N as Collapsed,A as CompactList,j as Completed,C as Idle,I as LiveStream,b as Paused,k as Running,S as WithError,Ee as __namedExportsOrder,Te as default};
