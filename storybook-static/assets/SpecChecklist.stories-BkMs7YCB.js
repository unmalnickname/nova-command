import{j as e}from"./cn-B2basOrb.js";import{r as k}from"./iframe-BOPWtB8I.js";import{S as w,a as f}from"./SpecChecklist-DGuW2M3Z.js";import"./preload-helper-PPVm8Dsz.js";import"./Badge-rM03HCIj.js";import"./index-D0ndif8a.js";import"./Avatar-BvWmZ9tu.js";import"./index-EV0tX0QG.js";import"./index-Cw2uVp6n.js";import"./index-Cuxsix0n.js";import"./clock-EOyvPQjs.js";import"./createLucideIcon-bxHlAGR8.js";import"./circle-check-CCdiWj4A.js";import"./circle-alert-CSuNM5Ux.js";import"./loader-circle-DreQ49VD.js";const R={title:"Molecules/SpecChecklist",component:w,tags:["autodocs"],decorators:[s=>e.jsx("div",{className:"w-96 p-4 bg-nova-bg-secondary rounded-lg",children:e.jsx(s,{})})]},t=[{id:"task-001",task:"Create ThemeContext with light/dark modes",completed:!0,completedAt:Date.now()-1e3*60*30,agentId:"friday-001",agentName:"Friday",agentAvatar:"https://api.dicebear.com/7.x/bottts/svg?seed=friday"},{id:"task-002",task:"Add CSS variables for both themes",completed:!0,completedAt:Date.now()-1e3*60*20,agentId:"friday-001",agentName:"Friday",agentAvatar:"https://api.dicebear.com/7.x/bottts/svg?seed=friday"},{id:"task-003",task:"Create toggle component in Settings",completed:!0,completedAt:Date.now()-1e3*60*10,agentId:"friday-001",agentName:"Friday",agentAvatar:"https://api.dicebear.com/7.x/bottts/svg?seed=friday"},{id:"task-004",task:"Implement localStorage persistence",completed:!1,status:"in_progress"},{id:"task-005",task:"Add system preference detection",completed:!1,status:"pending"},{id:"task-006",task:"Add transition animations",completed:!1,status:"pending"},{id:"task-007",task:"Write unit tests",completed:!1,status:"pending"},{id:"task-008",task:"Update documentation",completed:!1,status:"pending"}],o={args:{items:t,showAgent:!1,showTimestamp:!1}},c={args:{items:t,showAgent:!0,showTimestamp:!0}},i={args:{items:t,showAgent:!0,showTimestamp:!0,currentIndex:3}},m={args:{items:t.map((s,r)=>({...s,completed:!0,completedAt:Date.now()-1e3*60*(t.length-r)*5})),showAgent:!0,showTimestamp:!0}},d={args:{items:t.map((s,r)=>({...s,completed:!1,status:r===0?"in_progress":"pending"})),currentIndex:0}},p={args:{items:[{...t[0],completed:!0,completedAt:Date.now()-1e3*60*30},{...t[1],completed:!0,completedAt:Date.now()-1e3*60*20},{...t[2],completed:!1,status:"blocked"},...t.slice(3).map(s=>({...s,completed:!1,status:"pending"}))],showAgent:!0}},l={args:{items:t,maxItems:4}},u={render:()=>e.jsxs("div",{className:"space-y-4",children:[e.jsxs("div",{className:"flex items-center justify-between p-3 bg-nova-card rounded-lg",children:[e.jsx("span",{className:"text-sm text-text-primary",children:"Add Dark Mode"}),e.jsx(f,{completed:3,total:8})]}),e.jsxs("div",{className:"flex items-center justify-between p-3 bg-nova-card rounded-lg",children:[e.jsx("span",{className:"text-sm text-text-primary",children:"Refactor API Client"}),e.jsx(f,{completed:6,total:6})]}),e.jsxs("div",{className:"flex items-center justify-between p-3 bg-nova-card rounded-lg",children:[e.jsx("span",{className:"text-sm text-text-primary",children:"Fix Memory Leak"}),e.jsx(f,{completed:0,total:4})]})]})},g={render:()=>{const[s,r]=k.useState(t.map(x=>({...x,completed:!1,status:"pending"}))),[a,A]=k.useState(0);return k.useEffect(()=>{const x=setInterval(()=>{r(n=>a>=n.length?n:n.map((h,v)=>v===a?{...h,completed:!0,completedAt:Date.now(),status:"completed",agentName:"Friday",agentAvatar:"https://api.dicebear.com/7.x/bottts/svg?seed=friday"}:v===a+1?{...h,status:"in_progress"}:h)),A(n=>n+1)},2e3);return()=>clearInterval(x)},[a]),e.jsxs("div",{children:[e.jsx("p",{className:"text-xs text-text-muted mb-4",children:"Watch as items complete every 2 seconds..."}),e.jsx(w,{items:s,currentIndex:a,showAgent:!0,showTimestamp:!0})]})}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    items: mockChecklist,
    showAgent: false,
    showTimestamp: false
  }
}`,...o.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    items: mockChecklist,
    showAgent: true,
    showTimestamp: true
  }
}`,...c.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    items: mockChecklist,
    showAgent: true,
    showTimestamp: true,
    currentIndex: 3 // Currently working on item 4
  }
}`,...i.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    items: mockChecklist.map((item, i) => ({
      ...item,
      completed: true,
      completedAt: Date.now() - 1000 * 60 * (mockChecklist.length - i) * 5
    })),
    showAgent: true,
    showTimestamp: true
  }
}`,...m.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    items: mockChecklist.map((item, i) => ({
      ...item,
      completed: false,
      status: i === 0 ? 'in_progress' : 'pending'
    })),
    currentIndex: 0
  }
}`,...d.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    items: [{
      ...mockChecklist[0],
      completed: true,
      completedAt: Date.now() - 1000 * 60 * 30
    }, {
      ...mockChecklist[1],
      completed: true,
      completedAt: Date.now() - 1000 * 60 * 20
    }, {
      ...mockChecklist[2],
      completed: false,
      status: 'blocked'
    }, ...mockChecklist.slice(3).map(item => ({
      ...item,
      completed: false,
      status: 'pending' as const
    }))],
    showAgent: true
  }
}`,...p.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    items: mockChecklist,
    maxItems: 4
  }
}`,...l.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => <div className="space-y-4">
      <div className="flex items-center justify-between p-3 bg-nova-card rounded-lg">
        <span className="text-sm text-text-primary">Add Dark Mode</span>
        <SpecChecklistMini completed={3} total={8} />
      </div>
      <div className="flex items-center justify-between p-3 bg-nova-card rounded-lg">
        <span className="text-sm text-text-primary">Refactor API Client</span>
        <SpecChecklistMini completed={6} total={6} />
      </div>
      <div className="flex items-center justify-between p-3 bg-nova-card rounded-lg">
        <span className="text-sm text-text-primary">Fix Memory Leak</span>
        <SpecChecklistMini completed={0} total={4} />
      </div>
    </div>
}`,...u.parameters?.docs?.source}}};g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  render: () => {
    const [items, setItems] = React.useState<ChecklistItem[]>(mockChecklist.map(item => ({
      ...item,
      completed: false,
      status: 'pending'
    })));
    const [currentIndex, setCurrentIndex] = React.useState(0);
    React.useEffect(() => {
      const interval = setInterval(() => {
        setItems(prev => {
          if (currentIndex >= prev.length) return prev;
          return prev.map((item, i) => {
            if (i === currentIndex) {
              return {
                ...item,
                completed: true,
                completedAt: Date.now(),
                status: 'completed' as ChecklistItem['status'],
                agentName: 'Friday',
                agentAvatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=friday'
              };
            }
            if (i === currentIndex + 1) {
              return {
                ...item,
                status: 'in_progress' as ChecklistItem['status']
              };
            }
            return item;
          });
        });
        setCurrentIndex(prev => prev + 1);
      }, 2000);
      return () => clearInterval(interval);
    }, [currentIndex]);
    return <div>
        <p className="text-xs text-text-muted mb-4">
          Watch as items complete every 2 seconds...
        </p>
        <SpecChecklist items={items} currentIndex={currentIndex} showAgent={true} showTimestamp={true} />
      </div>;
  }
}`,...g.parameters?.docs?.source}}};const L=["Default","WithAgentAttribution","InProgress","AllCompleted","JustStarted","WithBlockedItem","PreviewMode","MiniProgress","LiveExecution"];export{m as AllCompleted,o as Default,i as InProgress,d as JustStarted,g as LiveExecution,u as MiniProgress,l as PreviewMode,c as WithAgentAttribution,p as WithBlockedItem,L as __namedExportsOrder,R as default};
