import{j as e,c as T}from"./cn-B2basOrb.js";import{r as g}from"./iframe-BOPWtB8I.js";import{R as V,V as O,S as B,T as K}from"./index-C4kUmSHx.js";import{T as R}from"./TaskCard-BBia4O_W.js";import{B as D}from"./Button-qO55PykB.js";import{P as N}from"./plus-Ch_rs1I_.js";import{E as q}from"./ellipsis-BlE-8dlF.js";import"./preload-helper-PPVm8Dsz.js";import"./index-EV0tX0QG.js";import"./index-Cw2uVp6n.js";import"./index-Cuxsix0n.js";import"./index-Ca_k0wuB.js";import"./index-D0ndif8a.js";import"./Avatar-BvWmZ9tu.js";import"./Badge-rM03HCIj.js";import"./bot-Cn_txRPx.js";import"./createLucideIcon-bxHlAGR8.js";import"./sparkles-ML7u1RR3.js";import"./file-text-CvV1YW7I.js";import"./calendar-D_pEfR_C.js";import"./message-square-B6pbYyS-.js";import"./paperclip-DkjJwZ1c.js";const E={default:"border-t-text-muted",primary:"border-t-accent-primary",success:"border-t-accent-success",warning:"border-t-accent-warning",danger:"border-t-accent-danger",cyan:"border-t-accent-cyan"},t=g.forwardRef(({className:m,title:p,color:u="default",tasks:a,maxVisible:r,showAddTask:h=!0,onTaskClick:I,onAddTask:k,onMenuClick:A,...j},C)=>{const[y,S]=g.useState(!1),P=r&&!y?a.slice(0,r):a,f=r?a.length-r:0;return e.jsxs("div",{ref:C,className:T("flex flex-col w-72 min-w-72 bg-nova-bg-secondary rounded-lg border-t-4",E[u],m),...j,children:[e.jsxs("div",{className:"flex items-center justify-between px-3 py-3 border-b border-border-subtle",children:[e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("h3",{className:"font-semibold text-text-primary",children:p}),e.jsx("span",{className:"text-xs text-text-muted bg-nova-input px-2 py-0.5 rounded-full",children:a.length})]}),e.jsxs("div",{className:"flex items-center gap-1",children:[h&&e.jsx("button",{onClick:k,className:"p-1 text-text-muted hover:text-text-primary hover:bg-nova-hover rounded transition-colors",children:e.jsx(N,{className:"h-4 w-4"})}),e.jsx("button",{onClick:A,className:"p-1 text-text-muted hover:text-text-primary hover:bg-nova-hover rounded transition-colors",children:e.jsx(q,{className:"h-4 w-4"})})]})]}),e.jsxs(V,{className:"flex-1 overflow-hidden",children:[e.jsx(O,{className:"h-full max-h-[calc(100vh-200px)]",children:e.jsxs("div",{className:"p-2 space-y-2",children:[P.map(s=>e.jsx(R,{taskId:s.taskId,title:s.title,description:s.description,status:s.status,priority:s.priority,assignees:s.assignees,tags:s.tags,commentCount:s.commentCount,attachmentCount:s.attachmentCount,dueDate:s.dueDate,progress:s.progress,isAITask:s.isAITask,onClick:()=>I?.(s.id)},s.id)),a.length===0&&e.jsx("div",{className:"text-center py-8 text-text-muted text-sm",children:"No tasks"}),f>0&&!y&&e.jsxs("button",{onClick:()=>S(!0),className:"w-full py-2 text-sm text-accent-primary hover:underline",children:["Show ",f," more"]})]})}),e.jsx(B,{className:"flex select-none touch-none p-0.5 bg-transparent transition-colors duration-150 ease-out hover:bg-nova-hover data-[orientation=vertical]:w-2",orientation:"vertical",children:e.jsx(K,{className:"flex-1 bg-nova-input rounded-full relative"})})]}),h&&e.jsx("div",{className:"p-2 border-t border-border-subtle",children:e.jsxs(D,{variant:"ghost",className:"w-full justify-start text-text-muted",onClick:k,children:[e.jsx(N,{className:"h-4 w-4 mr-2"}),"Add task"]})})]})});t.displayName="KanbanColumn";const x=g.forwardRef(({className:m,children:p,...u},a)=>e.jsx("div",{ref:a,className:T("flex gap-4 p-4 overflow-x-auto",m),...u,children:p}));x.displayName="KanbanBoard";t.__docgenInfo={description:"",methods:[],displayName:"KanbanColumn",props:{title:{required:!0,tsType:{name:"string"},description:"Column title"},color:{required:!1,tsType:{name:"union",raw:"'default' | 'primary' | 'success' | 'warning' | 'danger' | 'cyan'",elements:[{name:"literal",value:"'default'"},{name:"literal",value:"'primary'"},{name:"literal",value:"'success'"},{name:"literal",value:"'warning'"},{name:"literal",value:"'danger'"},{name:"literal",value:"'cyan'"}]},description:"Column color accent",defaultValue:{value:"'default'",computed:!1}},tasks:{required:!0,tsType:{name:"Array",elements:[{name:"KanbanTask"}],raw:"KanbanTask[]"},description:"Tasks in this column"},maxVisible:{required:!1,tsType:{name:"number"},description:'Max tasks to show before "show more"'},showAddTask:{required:!1,tsType:{name:"boolean"},description:"Show add task button",defaultValue:{value:"true",computed:!1}},onTaskClick:{required:!1,tsType:{name:"signature",type:"function",raw:"(taskId: string) => void",signature:{arguments:[{type:{name:"string"},name:"taskId"}],return:{name:"void"}}},description:"On task click"},onAddTask:{required:!1,tsType:{name:"signature",type:"function",raw:"() => void",signature:{arguments:[],return:{name:"void"}}},description:"On add task click"},onMenuClick:{required:!1,tsType:{name:"signature",type:"function",raw:"() => void",signature:{arguments:[],return:{name:"void"}}},description:"On column menu click"}}};x.__docgenInfo={description:"",methods:[],displayName:"KanbanBoard",props:{children:{required:!0,tsType:{name:"ReactReactNode",raw:"React.ReactNode"},description:""}}};const ce={title:"Organisms/KanbanColumn",component:t,tags:["autodocs"],parameters:{layout:"padded"}},v=[{id:"1",taskId:"NOVA-101",title:"Research competitor features",description:"Analyze top 5 AI platforms",priority:"low",tags:["research"]},{id:"2",taskId:"NOVA-102",title:"Design new dashboard layout",priority:"medium",assignees:[{id:"1",name:"Loki",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=loki"}]}],b=[{id:"3",taskId:"NOVA-103",title:"Implement WebSocket handlers",description:"Real-time message handling",priority:"high",tags:["backend","core"],assignees:[{id:"1",name:"Friday",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=friday"}],commentCount:5},{id:"4",taskId:"NOVA-104",title:"Auto-generate test cases",isAITask:!0,progress:67,assignees:[{id:"1",name:"Nova",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=nova"}]},{id:"5",taskId:"NOVA-105",title:"Update deployment configs",priority:"medium",tags:["devops"],dueDate:"Today",assignees:[{id:"1",name:"Shuri",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=shuri"}]}],w=[{id:"6",taskId:"NOVA-106",title:"API documentation review",priority:"medium",assignees:[{id:"1",name:"Friday",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=friday"},{id:"2",name:"Nova",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=nova"}],commentCount:12}],F=[{id:"7",taskId:"NOVA-100",title:"Set up CI/CD pipeline",status:"completed",assignees:[{id:"1",name:"Shuri",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=shuri"}]}],o={args:{title:"In Progress",color:"primary",tasks:b}},n={args:{title:"Backlog",color:"default",tasks:v}},i={args:{title:"AI Processing",color:"cyan",tasks:[{id:"1",taskId:"NOVA-201",title:"Generate API docs",isAITask:!0,progress:45,assignees:[{id:"1",name:"Friday",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=friday"}]},{id:"2",taskId:"NOVA-202",title:"Code review analysis",isAITask:!0,progress:82,assignees:[{id:"1",name:"Nova",avatarSrc:"https://api.dicebear.com/7.x/bottts/svg?seed=nova"}]}]}},c={args:{title:"Done",color:"success",tasks:[]}},l={render:()=>e.jsxs(x,{children:[e.jsx(t,{title:"Backlog",color:"default",tasks:v}),e.jsx(t,{title:"In Progress",color:"primary",tasks:b}),e.jsx(t,{title:"Review",color:"warning",tasks:w}),e.jsx(t,{title:"Done",color:"success",tasks:F})]}),parameters:{layout:"fullscreen"}},d={args:{title:"All Tasks",tasks:[...v,...b,...w],maxVisible:3}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    title: 'In Progress',
    color: 'primary',
    tasks: inProgressTasks
  }
}`,...o.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  args: {
    title: 'Backlog',
    color: 'default',
    tasks: backlogTasks
  }
}`,...n.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    title: 'AI Processing',
    color: 'cyan',
    tasks: [{
      id: '1',
      taskId: 'NOVA-201',
      title: 'Generate API docs',
      isAITask: true,
      progress: 45,
      assignees: [{
        id: '1',
        name: 'Friday',
        avatarSrc: 'https://api.dicebear.com/7.x/bottts/svg?seed=friday'
      }]
    }, {
      id: '2',
      taskId: 'NOVA-202',
      title: 'Code review analysis',
      isAITask: true,
      progress: 82,
      assignees: [{
        id: '1',
        name: 'Nova',
        avatarSrc: 'https://api.dicebear.com/7.x/bottts/svg?seed=nova'
      }]
    }]
  }
}`,...i.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    title: 'Done',
    color: 'success',
    tasks: []
  }
}`,...c.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => <KanbanBoard>
      <KanbanColumn title="Backlog" color="default" tasks={backlogTasks} />
      <KanbanColumn title="In Progress" color="primary" tasks={inProgressTasks} />
      <KanbanColumn title="Review" color="warning" tasks={reviewTasks} />
      <KanbanColumn title="Done" color="success" tasks={completedTasks} />
    </KanbanBoard>,
  parameters: {
    layout: 'fullscreen'
  }
}`,...l.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    title: 'All Tasks',
    tasks: [...backlogTasks, ...inProgressTasks, ...reviewTasks],
    maxVisible: 3
  }
}`,...d.parameters?.docs?.source}}};const le=["Default","Backlog","AIProcessing","Empty","FullBoard","WithMaxVisible"];export{i as AIProcessing,n as Backlog,o as Default,c as Empty,l as FullBoard,d as WithMaxVisible,le as __namedExportsOrder,ce as default};
