import{j as e}from"./cn-B2basOrb.js";import{S as k,a as n}from"./SpecPreview-BTf1VPjV.js";import"./iframe-BOPWtB8I.js";import"./preload-helper-PPVm8Dsz.js";import"./index-D0ndif8a.js";import"./Badge-rM03HCIj.js";import"./Button-qO55PykB.js";import"./index-Cuxsix0n.js";import"./sparkles-ML7u1RR3.js";import"./createLucideIcon-bxHlAGR8.js";import"./chevron-up-CN8KCsqn.js";import"./chevron-down-atK2gpCn.js";import"./square-check-big-d8eAiu1M.js";import"./file-text-CvV1YW7I.js";import"./clock-EOyvPQjs.js";import"./external-link-DkV9_qkR.js";const F={title:"Molecules/SpecPreview",component:k,tags:["autodocs"],argTypes:{status:{control:"select",options:["draft","approved","in_progress","completed","rejected","archived"]},variant:{control:"select",options:["default","expanded","compact"]}},decorators:[t=>e.jsx("div",{className:"w-96",children:e.jsx(t,{})})]},g=[{id:"req-001",description:"Toggle switch in settings page",priority:"must",status:"pending"},{id:"req-002",description:"Persist preference to localStorage",priority:"must",status:"pending"},{id:"req-003",description:"Respect system preference on first visit",priority:"should",status:"pending"},{id:"req-004",description:"Smooth transition animation",priority:"could",status:"pending"}],a=[{id:"task-001",task:"Create ThemeContext with light/dark modes",completed:!1},{id:"task-002",task:"Add CSS variables for both themes",completed:!1},{id:"task-003",task:"Create toggle component in Settings",completed:!1},{id:"task-004",task:"Implement localStorage persistence",completed:!1},{id:"task-005",task:"Add system preference detection",completed:!1},{id:"task-006",task:"Add transition animations",completed:!1},{id:"task-007",task:"Write unit tests",completed:!1},{id:"task-008",task:"Update documentation",completed:!1}],s={args:{changeId:"add-dark-mode",title:"Add Dark Mode to Settings",status:"draft",summary:"Implement a dark mode toggle in the settings page that allows users to switch between light and dark themes.",requirements:g,checklist:a,createdAt:Date.now()-1e3*60*30,expanded:!1,onToggleExpand:()=>console.log("Toggle expand"),onApprove:()=>console.log("Approve"),onReject:()=>console.log("Reject"),onViewFull:()=>console.log("View full")}},o={args:{...s.args,expanded:!0}},i={args:{changeId:"add-user-auth",title:"Implement User Authentication Flow",status:"approved",summary:"Add OAuth2 authentication with Google and GitHub providers.",requirements:g.map(t=>({...t,status:"pending"})),checklist:a,createdAt:Date.now()-1e3*60*60}},r={args:{changeId:"refactor-api-client",title:"Refactor API Client Module",status:"in_progress",summary:"Consolidate API calls into a unified client with better error handling.",requirements:[{id:"req-001",description:"Unified error handling",priority:"must",status:"implemented"},{id:"req-002",description:"Request retry logic",priority:"must",status:"implemented"},{id:"req-003",description:"Request caching",priority:"should",status:"pending"}],checklist:[{id:"task-001",task:"Create ApiClient class",completed:!0,completedAt:Date.now()-1e3*60*10},{id:"task-002",task:"Implement error interceptor",completed:!0,completedAt:Date.now()-1e3*60*5},{id:"task-003",task:"Add retry mechanism",completed:!0,completedAt:Date.now()-1e3*60*2},{id:"task-004",task:"Migrate existing calls",completed:!1},{id:"task-005",task:"Add request caching",completed:!1},{id:"task-006",task:"Write integration tests",completed:!1}],createdAt:Date.now()-1e3*60*120,expanded:!0}},d={args:{...r.args,expanded:!1}},c={args:{changeId:"fix-memory-leak",title:"Fix Memory Leak in Worker Threads",status:"completed",summary:"Identified and fixed memory leak in background worker threads.",requirements:[{id:"req-001",description:"Identify leak source",priority:"must",status:"verified"},{id:"req-002",description:"Implement fix",priority:"must",status:"verified"},{id:"req-003",description:"Add memory monitoring",priority:"should",status:"implemented"}],checklist:[{id:"task-001",task:"Profile memory usage",completed:!0},{id:"task-002",task:"Identify leak in event listeners",completed:!0},{id:"task-003",task:"Add cleanup on worker termination",completed:!0},{id:"task-004",task:"Verify fix with stress test",completed:!0}],createdAt:Date.now()-1e3*60*60*24}},l={args:{changeId:"add-feature-flags",title:"Add Feature Flag System",status:"rejected",summary:"Proposed feature flag system using environment variables.",requirements:g.slice(0,2),checklist:a.slice(0,3),createdAt:Date.now()-1e3*60*60*2}},m={args:{changeId:"update-deps-jan-2026",title:"January 2026 Dependency Updates",status:"archived",summary:"Monthly dependency update batch.",checklist:a.slice(0,4).map(t=>({...t,completed:!0})),createdAt:Date.now()-1e3*60*60*24*30}},p={render:()=>e.jsxs("div",{className:"space-y-2",children:[e.jsx(n,{changeId:"add-dark-mode",title:"Add Dark Mode to Settings",status:"draft",onClick:()=>console.log("Click draft")}),e.jsx(n,{changeId:"refactor-api",title:"Refactor API Client Module",status:"in_progress",progress:50,onClick:()=>console.log("Click in progress")}),e.jsx(n,{changeId:"fix-memory",title:"Fix Memory Leak in Worker Threads",status:"completed",onClick:()=>console.log("Click completed")}),e.jsx(n,{changeId:"add-auth",title:"Implement User Authentication",status:"approved",onClick:()=>console.log("Click approved")})]})},u={render:()=>e.jsxs("div",{className:"space-y-4",children:[e.jsx("h3",{className:"text-sm font-medium text-text-muted",children:"Spec Workflow Example"}),e.jsxs("div",{className:"space-y-3",children:[e.jsx("p",{className:"text-xs text-text-muted",children:'1. User requests: "@Friday add dark mode"'}),e.jsx(k,{changeId:"add-dark-mode",title:"Add Dark Mode to Settings",status:"draft",summary:"Implement a dark mode toggle in the settings page.",requirements:g,checklist:a,createdAt:Date.now(),expanded:!0,onApprove:()=>alert("Spec approved! Agent will start working."),onReject:()=>alert("Request changes to the spec."),onViewFull:()=>alert("Opening full spec view...")})]})]})};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    changeId: 'add-dark-mode',
    title: 'Add Dark Mode to Settings',
    status: 'draft',
    summary: 'Implement a dark mode toggle in the settings page that allows users to switch between light and dark themes.',
    requirements: mockRequirements,
    checklist: mockChecklist,
    createdAt: Date.now() - 1000 * 60 * 30,
    // 30 min ago
    expanded: false,
    onToggleExpand: () => console.log('Toggle expand'),
    onApprove: () => console.log('Approve'),
    onReject: () => console.log('Reject'),
    onViewFull: () => console.log('View full')
  }
}`,...s.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    ...Draft.args,
    expanded: true
  }
}`,...o.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    changeId: 'add-user-auth',
    title: 'Implement User Authentication Flow',
    status: 'approved',
    summary: 'Add OAuth2 authentication with Google and GitHub providers.',
    requirements: mockRequirements.map(r => ({
      ...r,
      status: 'pending' as const
    })),
    checklist: mockChecklist,
    createdAt: Date.now() - 1000 * 60 * 60 // 1 hour ago
  }
}`,...i.parameters?.docs?.source}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  args: {
    changeId: 'refactor-api-client',
    title: 'Refactor API Client Module',
    status: 'in_progress',
    summary: 'Consolidate API calls into a unified client with better error handling.',
    requirements: [{
      id: 'req-001',
      description: 'Unified error handling',
      priority: 'must',
      status: 'implemented'
    }, {
      id: 'req-002',
      description: 'Request retry logic',
      priority: 'must',
      status: 'implemented'
    }, {
      id: 'req-003',
      description: 'Request caching',
      priority: 'should',
      status: 'pending'
    }],
    checklist: [{
      id: 'task-001',
      task: 'Create ApiClient class',
      completed: true,
      completedAt: Date.now() - 1000 * 60 * 10
    }, {
      id: 'task-002',
      task: 'Implement error interceptor',
      completed: true,
      completedAt: Date.now() - 1000 * 60 * 5
    }, {
      id: 'task-003',
      task: 'Add retry mechanism',
      completed: true,
      completedAt: Date.now() - 1000 * 60 * 2
    }, {
      id: 'task-004',
      task: 'Migrate existing calls',
      completed: false
    }, {
      id: 'task-005',
      task: 'Add request caching',
      completed: false
    }, {
      id: 'task-006',
      task: 'Write integration tests',
      completed: false
    }],
    createdAt: Date.now() - 1000 * 60 * 120,
    // 2 hours ago
    expanded: true
  }
}`,...r.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    ...InProgress.args,
    expanded: false
  }
}`,...d.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    changeId: 'fix-memory-leak',
    title: 'Fix Memory Leak in Worker Threads',
    status: 'completed',
    summary: 'Identified and fixed memory leak in background worker threads.',
    requirements: [{
      id: 'req-001',
      description: 'Identify leak source',
      priority: 'must',
      status: 'verified'
    }, {
      id: 'req-002',
      description: 'Implement fix',
      priority: 'must',
      status: 'verified'
    }, {
      id: 'req-003',
      description: 'Add memory monitoring',
      priority: 'should',
      status: 'implemented'
    }],
    checklist: [{
      id: 'task-001',
      task: 'Profile memory usage',
      completed: true
    }, {
      id: 'task-002',
      task: 'Identify leak in event listeners',
      completed: true
    }, {
      id: 'task-003',
      task: 'Add cleanup on worker termination',
      completed: true
    }, {
      id: 'task-004',
      task: 'Verify fix with stress test',
      completed: true
    }],
    createdAt: Date.now() - 1000 * 60 * 60 * 24 // 1 day ago
  }
}`,...c.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    changeId: 'add-feature-flags',
    title: 'Add Feature Flag System',
    status: 'rejected',
    summary: 'Proposed feature flag system using environment variables.',
    requirements: mockRequirements.slice(0, 2),
    checklist: mockChecklist.slice(0, 3),
    createdAt: Date.now() - 1000 * 60 * 60 * 2
  }
}`,...l.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    changeId: 'update-deps-jan-2026',
    title: 'January 2026 Dependency Updates',
    status: 'archived',
    summary: 'Monthly dependency update batch.',
    checklist: mockChecklist.slice(0, 4).map(c => ({
      ...c,
      completed: true
    })),
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 30 // 30 days ago
  }
}`,...m.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: () => <div className="space-y-2">
      <SpecPreviewCompact changeId="add-dark-mode" title="Add Dark Mode to Settings" status="draft" onClick={() => console.log('Click draft')} />
      <SpecPreviewCompact changeId="refactor-api" title="Refactor API Client Module" status="in_progress" progress={50} onClick={() => console.log('Click in progress')} />
      <SpecPreviewCompact changeId="fix-memory" title="Fix Memory Leak in Worker Threads" status="completed" onClick={() => console.log('Click completed')} />
      <SpecPreviewCompact changeId="add-auth" title="Implement User Authentication" status="approved" onClick={() => console.log('Click approved')} />
    </div>
}`,...p.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => <div className="space-y-4">
      <h3 className="text-sm font-medium text-text-muted">Spec Workflow Example</h3>

      <div className="space-y-3">
        <p className="text-xs text-text-muted">1. User requests: "@Friday add dark mode"</p>
        <SpecPreview changeId="add-dark-mode" title="Add Dark Mode to Settings" status="draft" summary="Implement a dark mode toggle in the settings page." requirements={mockRequirements} checklist={mockChecklist} createdAt={Date.now()} expanded={true} onApprove={() => alert('Spec approved! Agent will start working.')} onReject={() => alert('Request changes to the spec.')} onViewFull={() => alert('Opening full spec view...')} />
      </div>
    </div>
}`,...u.parameters?.docs?.source}}};const b=["Draft","DraftExpanded","Approved","InProgress","InProgressCompact","Completed","Rejected","Archived","CompactList","SpecWorkflow"];export{i as Approved,m as Archived,p as CompactList,c as Completed,s as Draft,o as DraftExpanded,r as InProgress,d as InProgressCompact,l as Rejected,u as SpecWorkflow,b as __namedExportsOrder,F as default};
