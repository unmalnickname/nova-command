import{j as e,c as n}from"./cn-B2basOrb.js";import{r as M}from"./iframe-BOPWtB8I.js";import{A as P}from"./Avatar-BvWmZ9tu.js";import{B as z}from"./Badge-rM03HCIj.js";import{S as k,b as w,c as m}from"./Skeleton-CRILS9HF.js";import{M as T,A as L}from"./MetricCard-BQtlPUYw.js";import{S as O}from"./sparkles-ML7u1RR3.js";import{L as _}from"./loader-circle-DreQ49VD.js";import{C as U}from"./circle-check-CCdiWj4A.js";import{C as B}from"./circle-alert-CSuNM5Ux.js";import{Z as Q}from"./zap-CGQfLm5o.js";import{C as Z}from"./clock-EOyvPQjs.js";import"./preload-helper-PPVm8Dsz.js";import"./index-EV0tX0QG.js";import"./index-Cw2uVp6n.js";import"./index-Cuxsix0n.js";import"./index-D0ndif8a.js";import"./createLucideIcon-bxHlAGR8.js";const G=({status:t,hasActiveStream:a})=>{const r={online:"bg-accent-success shadow-[0_0_5px_rgba(34,197,94,0.8)] animate-pulse",idle:"bg-accent-success",busy:"bg-accent-warning",offline:"bg-text-muted/60 border border-text-muted/40"};return e.jsxs("div",{className:"relative",children:[e.jsx("div",{className:n("size-2 rounded-full",r[t])}),a&&e.jsx("div",{className:"absolute -top-1 -right-1 size-2 rounded-full bg-accent-primary animate-ping"})]})};function C(t){if(!t)return"Never";const a=Date.now()-t,r=Math.floor(a/1e3);if(r<60)return"Just now";const c=Math.floor(r/60);if(c<60)return`${c}m ago`;const l=Math.floor(c/60);return l<24?`${l}h ago`:`${Math.floor(l/24)}d ago`}function J(t){if(!t)return"Unknown";if(t<60)return`${t}s`;const a=Math.floor(t/60);if(a<60)return`${a}m`;const r=Math.floor(a/60);return r<24?`${r}h ${a%60}m`:`${Math.floor(r/24)}d ${r%24}h`}const X=({agent:t,visible:a})=>a?e.jsx("div",{className:"absolute left-full top-0 ml-2 z-50 pointer-events-none",children:e.jsxs("div",{className:"bg-[#1a1d24] border border-border-subtle rounded-lg p-3 shadow-xl min-w-[200px] animate-in fade-in slide-in-from-left-2 duration-150",children:[e.jsxs("div",{className:"flex items-center gap-2 mb-3 pb-2 border-b border-border-subtle",children:[e.jsx(P,{src:t.avatar,alt:t.name,size:"sm"}),e.jsxs("div",{children:[e.jsx("p",{className:"text-sm font-semibold text-white",children:t.name}),e.jsx("p",{className:"text-[10px] text-text-muted",children:t.role})]})]}),e.jsxs("div",{className:"flex items-start gap-2 mb-2",children:[e.jsx(Q,{className:"h-3.5 w-3.5 text-accent-primary mt-0.5 shrink-0"}),e.jsxs("div",{children:[e.jsx("p",{className:"text-[10px] text-text-muted uppercase tracking-wider mb-0.5",children:"Current Task"}),e.jsx("p",{className:"text-xs text-white",children:t.currentTask||t.statusText||"No active task"})]})]}),e.jsxs("div",{className:"flex items-start gap-2",children:[e.jsx(Z,{className:"h-3.5 w-3.5 text-accent-cyan mt-0.5 shrink-0"}),e.jsxs("div",{children:[e.jsx("p",{className:"text-[10px] text-text-muted uppercase tracking-wider mb-0.5",children:"Uptime"}),e.jsx("p",{className:"text-xs text-white font-mono",children:J(t.uptime)})]})]}),t.isHealthy!==void 0&&e.jsxs("div",{className:"mt-2 pt-2 border-t border-border-subtle flex items-center gap-2",children:[e.jsx("span",{className:n("size-2 rounded-full",t.isHealthy?"bg-accent-success":"bg-accent-danger")}),e.jsx("span",{className:"text-[10px] text-text-muted",children:t.isHealthy?"Healthy":"Unhealthy"})]})]})}):null,K=({data:t,status:a})=>{const c=t||[20,20,20,20,20],l={online:"bg-accent-success",idle:"bg-text-muted/40",busy:"bg-accent-warning",offline:"bg-text-muted/30"};return e.jsx("div",{className:n("w-12 h-6 flex items-end gap-0.5",a==="offline"&&"opacity-30 grayscale"),children:c.map((b,v)=>e.jsx("div",{className:n("w-1 rounded-t",l[a]),style:{height:`${b}%`}},v))})},Y=()=>e.jsxs("aside",{className:"w-80 bg-[#111620] border-l border-border-subtle flex flex-col shrink-0 overflow-hidden",children:[e.jsxs("div",{className:"p-4 border-b border-border-subtle",children:[e.jsx(k,{width:100,height:12,className:"mb-4"}),e.jsxs("div",{className:"grid grid-cols-2 gap-3",children:[e.jsx(w,{}),e.jsx(w,{})]})]}),e.jsxs("div",{className:"flex-1 overflow-y-auto p-4",children:[e.jsx(k,{width:100,height:12,className:"mb-3"}),e.jsxs("div",{className:"space-y-3",children:[e.jsx(m,{}),e.jsx(m,{}),e.jsx(m,{}),e.jsx(m,{})]})]})]}),ee=({error:t,onRetry:a})=>e.jsx("aside",{className:"w-80 bg-[#111620] border-l border-border-subtle flex flex-col shrink-0 overflow-hidden",children:e.jsxs("div",{className:"flex-1 flex flex-col items-center justify-center p-6 text-center",children:[e.jsx("div",{className:"size-12 rounded-full bg-accent-danger/20 flex items-center justify-center mb-3",children:e.jsx(B,{className:"h-6 w-6 text-accent-danger"})}),e.jsx("p",{className:"text-sm font-medium text-white mb-1",children:"Failed to load telemetry"}),e.jsx("p",{className:"text-xs text-text-muted mb-4",children:t.message}),a&&e.jsx("button",{onClick:a,className:"px-4 py-2 text-xs font-medium bg-accent-primary hover:bg-accent-primary/80 text-white rounded-lg transition-colors",children:"Retry"})]})}),A=({activeAgents:t=0,totalAgents:a=0,costPerHour:r="$0.00",costWarning:c=!1,agents:l=[],pendingTasks:b=0,taskProgress:v=0,estimatedCompletion:S="0m",highPriorityTasks:I=0,systemIntegrity:d=100,onAgentClick:H,onTaskQueueClick:E,isLoading:$=!1,error:y=null,onRetry:R,className:F,claudeFlowMetrics:i,specsInProgress:q=0,specsCompletedToday:W=0,onClaudeFlowClick:D})=>{const[V,j]=M.useState(null);return $?e.jsx(Y,{}):y?e.jsx(ee,{error:y,onRetry:R}):e.jsxs("aside",{className:n("w-80 bg-[#111620] border-l border-border-subtle flex flex-col shrink-0 overflow-hidden",F),children:[e.jsxs("div",{className:"p-4 border-b border-border-subtle",children:[e.jsx("h2",{className:"text-xs font-bold text-text-muted uppercase tracking-wider mb-4",children:"Live Telemetry"}),e.jsxs("div",{className:"grid grid-cols-2 gap-3",children:[e.jsx(T,{label:"Active Agents",value:t,unit:`/ ${a}`,trend:t>0?"up":"neutral",trendValue:t>0?`+${t} Online`:void 0}),e.jsx(T,{label:"Total Cost",value:r,unit:"/hr",trend:c?"down":"neutral",trendValue:c?"Limit nearing":void 0,variant:c?"glow":"default"})]})]}),e.jsxs("div",{className:"flex-1 overflow-y-auto p-4",children:[e.jsxs("div",{className:"flex items-center justify-between mb-3",children:[e.jsx("h3",{className:"text-xs font-bold text-text-muted uppercase tracking-wider",children:"Swarm Roster"}),e.jsx(z,{variant:"ghost",size:"sm",children:"Status"})]}),e.jsx("div",{className:"space-y-3",children:l.map(s=>e.jsxs("div",{onClick:()=>H?.(s),onMouseEnter:()=>j(s.id),onMouseLeave:()=>j(null),className:n("relative flex items-center gap-3 p-2 rounded-lg transition-all cursor-pointer group",s.status==="offline"?"bg-transparent opacity-50 hover:opacity-100":"bg-white/[0.03] hover:bg-white/[0.06] border border-transparent hover:border-border-subtle"),children:[e.jsxs("div",{className:n("relative",s.status==="offline"&&"grayscale"),children:[e.jsx(P,{src:s.avatar,alt:s.name,size:"md"}),e.jsx("div",{className:"absolute -bottom-0.5 -right-0.5 size-3 bg-[#111620] rounded-full flex items-center justify-center",children:e.jsx(G,{status:s.status,hasActiveStream:s.hasActiveStream})})]}),e.jsxs("div",{className:"flex-1 min-w-0",children:[e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("h4",{className:n("text-sm font-medium truncate transition-colors",s.status==="offline"?"text-text-muted group-hover:text-text-primary":"text-white group-hover:text-accent-primary"),children:s.name}),s.isHealthy&&e.jsx("span",{className:"size-1.5 rounded-full bg-accent-success",title:"Healthy"})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("p",{className:n("text-[11px] truncate",s.status==="online"&&"text-accent-cyan",s.status==="busy"&&"text-accent-warning",s.status==="idle"&&"text-text-muted",s.status==="offline"&&"text-text-muted/60"),children:s.statusText||s.status.charAt(0).toUpperCase()+s.status.slice(1)}),s.lastSeen&&e.jsx("span",{className:"text-[10px] text-text-muted/50 font-mono",children:C(s.lastSeen)})]})]}),e.jsx(K,{data:s.activity,status:s.status}),e.jsx(X,{agent:s,visible:V===s.id})]},s.id))}),e.jsxs("div",{className:"mt-8 mb-3",children:[e.jsx("h3",{className:"text-xs font-bold text-text-muted uppercase tracking-wider mb-3",children:"Task Queue"}),e.jsxs("div",{onClick:E,className:"p-3 bg-nova-secondary rounded-lg border border-border-subtle cursor-pointer hover:border-accent-primary/30 hover:bg-nova-secondary/80 transition-all group",children:[e.jsxs("div",{className:"flex items-center justify-between mb-2",children:[e.jsx("span",{className:"text-xs text-text-primary group-hover:text-white transition-colors",children:"Pending Operations"}),e.jsx("span",{className:"text-xs font-bold text-white font-mono",children:b})]}),e.jsx("div",{className:"w-full bg-nova-bg rounded-full h-1.5 mb-2 overflow-hidden",children:e.jsx("div",{className:"bg-accent-primary h-1.5 rounded-full transition-all duration-500",style:{width:`${v}%`}})}),e.jsxs("div",{className:"text-[10px] text-text-muted/60 flex justify-between",children:[e.jsxs("span",{children:["Est. completion: ",S]}),e.jsxs("span",{children:["High Priority: ",I]})]})]})]}),i&&e.jsxs("div",{className:"mt-4 mb-3",children:[e.jsxs("h3",{className:"text-xs font-bold text-text-muted uppercase tracking-wider mb-3 flex items-center gap-2",children:[e.jsx(O,{className:"h-3 w-3 text-accent-cyan"}),"OpenSpec Engine"]}),e.jsxs("div",{onClick:D,className:n("p-3 rounded-lg border cursor-pointer transition-all group",i.connected?"bg-accent-cyan/5 border-accent-cyan/30 hover:border-accent-cyan/50":"bg-nova-secondary border-border-subtle hover:border-accent-primary/30"),children:[e.jsxs("div",{className:"flex items-center justify-between mb-3",children:[e.jsx("div",{className:"flex items-center gap-2",children:i.connected?e.jsxs(e.Fragment,{children:[e.jsx("span",{className:"size-2 rounded-full bg-accent-success animate-pulse"}),e.jsx("span",{className:"text-xs text-accent-success font-medium",children:"Connected"})]}):e.jsxs(e.Fragment,{children:[e.jsx("span",{className:"size-2 rounded-full bg-text-muted"}),e.jsx("span",{className:"text-xs text-text-muted",children:"Disconnected"})]})}),i.lastHeartbeat&&e.jsx("span",{className:"text-[10px] text-text-muted/50 font-mono",children:C(i.lastHeartbeat)})]}),i.activeRuns>0&&e.jsxs("div",{className:"flex items-center gap-2 mb-2 p-2 bg-accent-cyan/10 rounded",children:[e.jsx(_,{className:"h-3.5 w-3.5 text-accent-cyan animate-spin"}),e.jsxs("span",{className:"text-xs text-accent-cyan font-medium",children:[i.activeRuns," spec",i.activeRuns!==1?"s":""," executing"]})]}),e.jsxs("div",{className:"grid grid-cols-2 gap-2",children:[e.jsxs("div",{className:"text-center p-2 bg-nova-bg/50 rounded",children:[e.jsxs("div",{className:"flex items-center justify-center gap-1 mb-1",children:[e.jsx(L,{className:"h-3 w-3 text-text-muted"}),e.jsx("span",{className:"text-lg font-bold text-white",children:q})]}),e.jsx("span",{className:"text-[10px] text-text-muted",children:"In Progress"})]}),e.jsxs("div",{className:"text-center p-2 bg-nova-bg/50 rounded",children:[e.jsxs("div",{className:"flex items-center justify-center gap-1 mb-1",children:[e.jsx(U,{className:"h-3 w-3 text-accent-success"}),e.jsx("span",{className:"text-lg font-bold text-white",children:W})]}),e.jsx("span",{className:"text-[10px] text-text-muted",children:"Today"})]})]}),i.successRate!==void 0&&e.jsx("div",{className:"mt-2 pt-2 border-t border-border-subtle/50",children:e.jsxs("div",{className:"flex items-center justify-between text-[10px]",children:[e.jsx("span",{className:"text-text-muted",children:"Success Rate"}),e.jsxs("span",{className:n("font-medium",i.successRate>=90?"text-accent-success":i.successRate>=70?"text-accent-warning":"text-accent-danger"),children:[i.successRate,"%"]})]})})]})]})]}),e.jsxs("div",{className:"p-4 border-t border-border-subtle bg-[#0b0e14]",children:[e.jsxs("div",{className:"flex items-center justify-between mb-2",children:[e.jsx("span",{className:"text-xs font-medium text-text-muted",children:"System Integrity"}),e.jsxs("span",{className:n("text-xs font-bold",d>=80?"text-accent-success":d>=50?"text-accent-warning":"text-accent-danger"),children:[d,"%"]})]}),e.jsx("div",{className:"grid grid-cols-4 gap-1 h-1",children:[100,80,60,40].map((s,N)=>e.jsx("div",{className:n("rounded-sm",d>=s?"bg-accent-success":"bg-text-muted/20"),style:{opacity:d>=s?1-N*.2:.2}},N))})]})]})};A.__docgenInfo={description:"",methods:[],displayName:"TelemetryPanel",props:{activeAgents:{required:!1,tsType:{name:"number"},description:"",defaultValue:{value:"0",computed:!1}},totalAgents:{required:!1,tsType:{name:"number"},description:"",defaultValue:{value:"0",computed:!1}},costPerHour:{required:!1,tsType:{name:"string"},description:"",defaultValue:{value:"'$0.00'",computed:!1}},costWarning:{required:!1,tsType:{name:"boolean"},description:"",defaultValue:{value:"false",computed:!1}},agents:{required:!1,tsType:{name:"Array",elements:[{name:"Agent"}],raw:"Agent[]"},description:"",defaultValue:{value:"[]",computed:!1}},pendingTasks:{required:!1,tsType:{name:"number"},description:"",defaultValue:{value:"0",computed:!1}},taskProgress:{required:!1,tsType:{name:"number"},description:"",defaultValue:{value:"0",computed:!1}},estimatedCompletion:{required:!1,tsType:{name:"string"},description:"",defaultValue:{value:"'0m'",computed:!1}},highPriorityTasks:{required:!1,tsType:{name:"number"},description:"",defaultValue:{value:"0",computed:!1}},systemIntegrity:{required:!1,tsType:{name:"number"},description:"",defaultValue:{value:"100",computed:!1}},onAgentClick:{required:!1,tsType:{name:"signature",type:"function",raw:"(agent: Agent) => void",signature:{arguments:[{type:{name:"Agent"},name:"agent"}],return:{name:"void"}}},description:""},onTaskQueueClick:{required:!1,tsType:{name:"signature",type:"function",raw:"() => void",signature:{arguments:[],return:{name:"void"}}},description:""},isLoading:{required:!1,tsType:{name:"boolean"},description:"",defaultValue:{value:"false",computed:!1}},error:{required:!1,tsType:{name:"union",raw:"Error | null",elements:[{name:"Error"},{name:"null"}]},description:"",defaultValue:{value:"null",computed:!1}},onRetry:{required:!1,tsType:{name:"signature",type:"function",raw:"() => void",signature:{arguments:[],return:{name:"void"}}},description:""},className:{required:!1,tsType:{name:"string"},description:""},claudeFlowMetrics:{required:!1,tsType:{name:"ClaudeFlowMetrics"},description:""},specsInProgress:{required:!1,tsType:{name:"number"},description:"",defaultValue:{value:"0",computed:!1}},specsCompletedToday:{required:!1,tsType:{name:"number"},description:"",defaultValue:{value:"0",computed:!1}},onClaudeFlowClick:{required:!1,tsType:{name:"signature",type:"function",raw:"() => void",signature:{arguments:[],return:{name:"void"}}},description:""}}};const ve={title:"Organisms/TelemetryPanel",component:A,parameters:{layout:"fullscreen"},decorators:[t=>e.jsx("div",{style:{height:"700px",display:"flex",justifyContent:"flex-end"},children:e.jsx(t,{})})]},o=[{id:"a1",name:"Research-Bot-01",role:"Analyst",avatar:"https://api.dicebear.com/7.x/bottts/svg?seed=research",status:"online",statusText:"Thinking...",activity:[30,60,45,80,50]},{id:"a2",name:"Coder-X",role:"Dev",avatar:"https://api.dicebear.com/7.x/bottts/svg?seed=coder",status:"idle",activity:[20,20,20,20,20]},{id:"a3",name:"Copy-Writer-Alpha",role:"Writer",avatar:"https://api.dicebear.com/7.x/bottts/svg?seed=writer",status:"busy",statusText:"High Latency",activity:[90,85,95,80,90]},{id:"a4",name:"Market-Gpt-4",role:"Marketing",avatar:"https://api.dicebear.com/7.x/bottts/svg?seed=market",status:"offline"}],u={args:{activeAgents:12,totalAgents:15,costPerHour:"$4.20",costWarning:!1,agents:o,pendingTasks:45,taskProgress:75,estimatedCompletion:"12m",highPriorityTasks:3,systemIntegrity:98}},p={args:{activeAgents:14,totalAgents:15,costPerHour:"$12.50",costWarning:!0,agents:o,pendingTasks:120,taskProgress:35,estimatedCompletion:"45m",highPriorityTasks:8,systemIntegrity:92}},x={args:{activeAgents:0,totalAgents:15,costPerHour:"$0.00",costWarning:!1,agents:o.map(t=>({...t,status:"offline"})),pendingTasks:0,taskProgress:0,estimatedCompletion:"-",highPriorityTasks:0,systemIntegrity:100}},g={args:{activeAgents:12,totalAgents:15,costPerHour:"$4.20",costWarning:!1,agents:[{...o[0],claudeFlowId:"cf-agent-001",isExecuting:!0,currentSpec:"add-dark-mode",executionProgress:{completed:3,total:8},runId:"cf-run-abc123"},o[1],{...o[2],claudeFlowId:"cf-agent-003"},o[3]],pendingTasks:45,taskProgress:75,estimatedCompletion:"12m",highPriorityTasks:3,systemIntegrity:98,claudeFlowMetrics:{connected:!0,lastHeartbeat:Date.now()-5e3,activeRuns:2,completedToday:15,averageExecutionTime:180,successRate:94},specsInProgress:2,specsCompletedToday:15,onClaudeFlowClick:()=>console.log("Open Claude-Flow panel")}},f={args:{activeAgents:8,totalAgents:15,costPerHour:"$2.50",costWarning:!1,agents:o,pendingTasks:20,taskProgress:45,estimatedCompletion:"8m",highPriorityTasks:1,systemIntegrity:85,claudeFlowMetrics:{connected:!1,lastHeartbeat:Date.now()-1e3*60*5,activeRuns:0,completedToday:8,successRate:88},specsInProgress:0,specsCompletedToday:8}},h={args:{activeAgents:14,totalAgents:15,costPerHour:"$8.50",costWarning:!0,agents:[{id:"a1",name:"Friday",role:"Developer",avatar:"https://api.dicebear.com/7.x/bottts/svg?seed=friday",status:"busy",statusText:"Executing spec...",activity:[60,80,90,85,95],claudeFlowId:"cf-agent-friday",isExecuting:!0,currentSpec:"add-dark-mode",executionProgress:{completed:5,total:8}},{id:"a2",name:"Nova",role:"Coordinator",avatar:"https://api.dicebear.com/7.x/bottts/svg?seed=nova",status:"busy",statusText:"Executing spec...",activity:[70,75,80,85,90],claudeFlowId:"cf-agent-nova",isExecuting:!0,currentSpec:"implement-auth",executionProgress:{completed:2,total:12}},{id:"a3",name:"Shuri",role:"Product",avatar:"https://api.dicebear.com/7.x/bottts/svg?seed=shuri",status:"busy",statusText:"Executing spec...",activity:[50,60,70,80,75],claudeFlowId:"cf-agent-shuri",isExecuting:!0,currentSpec:"refactor-api",executionProgress:{completed:7,total:10}},{id:"a4",name:"Loki",role:"Content",avatar:"https://api.dicebear.com/7.x/bottts/svg?seed=loki",status:"online",activity:[20,20,20,20,20],claudeFlowId:"cf-agent-loki"}],pendingTasks:85,taskProgress:60,estimatedCompletion:"25m",highPriorityTasks:5,systemIntegrity:92,claudeFlowMetrics:{connected:!0,lastHeartbeat:Date.now()-1e3,activeRuns:3,completedToday:22,averageExecutionTime:240,successRate:96},specsInProgress:3,specsCompletedToday:22}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    activeAgents: 12,
    totalAgents: 15,
    costPerHour: '$4.20',
    costWarning: false,
    agents: mockAgents,
    pendingTasks: 45,
    taskProgress: 75,
    estimatedCompletion: '12m',
    highPriorityTasks: 3,
    systemIntegrity: 98
  }
}`,...u.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    activeAgents: 14,
    totalAgents: 15,
    costPerHour: '$12.50',
    costWarning: true,
    agents: mockAgents,
    pendingTasks: 120,
    taskProgress: 35,
    estimatedCompletion: '45m',
    highPriorityTasks: 8,
    systemIntegrity: 92
  }
}`,...p.parameters?.docs?.source}}};x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  args: {
    activeAgents: 0,
    totalAgents: 15,
    costPerHour: '$0.00',
    costWarning: false,
    agents: mockAgents.map(a => ({
      ...a,
      status: 'offline' as const
    })),
    pendingTasks: 0,
    taskProgress: 0,
    estimatedCompletion: '-',
    highPriorityTasks: 0,
    systemIntegrity: 100
  }
}`,...x.parameters?.docs?.source}}};g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    activeAgents: 12,
    totalAgents: 15,
    costPerHour: '$4.20',
    costWarning: false,
    agents: [{
      ...mockAgents[0],
      claudeFlowId: 'cf-agent-001',
      isExecuting: true,
      currentSpec: 'add-dark-mode',
      executionProgress: {
        completed: 3,
        total: 8
      },
      runId: 'cf-run-abc123'
    }, mockAgents[1], {
      ...mockAgents[2],
      claudeFlowId: 'cf-agent-003'
    }, mockAgents[3]],
    pendingTasks: 45,
    taskProgress: 75,
    estimatedCompletion: '12m',
    highPriorityTasks: 3,
    systemIntegrity: 98,
    claudeFlowMetrics: {
      connected: true,
      lastHeartbeat: Date.now() - 5000,
      activeRuns: 2,
      completedToday: 15,
      averageExecutionTime: 180,
      successRate: 94
    },
    specsInProgress: 2,
    specsCompletedToday: 15,
    onClaudeFlowClick: () => console.log('Open Claude-Flow panel')
  }
}`,...g.parameters?.docs?.source}}};f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    activeAgents: 8,
    totalAgents: 15,
    costPerHour: '$2.50',
    costWarning: false,
    agents: mockAgents,
    pendingTasks: 20,
    taskProgress: 45,
    estimatedCompletion: '8m',
    highPriorityTasks: 1,
    systemIntegrity: 85,
    claudeFlowMetrics: {
      connected: false,
      lastHeartbeat: Date.now() - 1000 * 60 * 5,
      // 5 minutes ago
      activeRuns: 0,
      completedToday: 8,
      successRate: 88
    },
    specsInProgress: 0,
    specsCompletedToday: 8
  }
}`,...f.parameters?.docs?.source}}};h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    activeAgents: 14,
    totalAgents: 15,
    costPerHour: '$8.50',
    costWarning: true,
    agents: [{
      id: 'a1',
      name: 'Friday',
      role: 'Developer',
      avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=friday',
      status: 'busy',
      statusText: 'Executing spec...',
      activity: [60, 80, 90, 85, 95],
      claudeFlowId: 'cf-agent-friday',
      isExecuting: true,
      currentSpec: 'add-dark-mode',
      executionProgress: {
        completed: 5,
        total: 8
      }
    }, {
      id: 'a2',
      name: 'Nova',
      role: 'Coordinator',
      avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=nova',
      status: 'busy',
      statusText: 'Executing spec...',
      activity: [70, 75, 80, 85, 90],
      claudeFlowId: 'cf-agent-nova',
      isExecuting: true,
      currentSpec: 'implement-auth',
      executionProgress: {
        completed: 2,
        total: 12
      }
    }, {
      id: 'a3',
      name: 'Shuri',
      role: 'Product',
      avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=shuri',
      status: 'busy',
      statusText: 'Executing spec...',
      activity: [50, 60, 70, 80, 75],
      claudeFlowId: 'cf-agent-shuri',
      isExecuting: true,
      currentSpec: 'refactor-api',
      executionProgress: {
        completed: 7,
        total: 10
      }
    }, {
      id: 'a4',
      name: 'Loki',
      role: 'Content',
      avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=loki',
      status: 'online',
      activity: [20, 20, 20, 20, 20],
      claudeFlowId: 'cf-agent-loki'
    }],
    pendingTasks: 85,
    taskProgress: 60,
    estimatedCompletion: '25m',
    highPriorityTasks: 5,
    systemIntegrity: 92,
    claudeFlowMetrics: {
      connected: true,
      lastHeartbeat: Date.now() - 1000,
      activeRuns: 3,
      completedToday: 22,
      averageExecutionTime: 240,
      successRate: 96
    },
    specsInProgress: 3,
    specsCompletedToday: 22
  }
}`,...h.parameters?.docs?.source}}};const ye=["Default","CostWarning","AllOffline","WithClaudeFlowConnected","WithClaudeFlowDisconnected","MultipleSpecsExecuting"];export{x as AllOffline,p as CostWarning,u as Default,h as MultipleSpecsExecuting,g as WithClaudeFlowConnected,f as WithClaudeFlowDisconnected,ye as __namedExportsOrder,ve as default};
