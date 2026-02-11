import{j as e,c as l}from"./cn-B2basOrb.js";import{r as o}from"./iframe-BOPWtB8I.js";import{H as P}from"./house-DhbIdbUq.js";import{F as z}from"./file-text-CvV1YW7I.js";import{U as D}from"./users-B7CKlljb.js";import{S as U}from"./settings-xfEvQ_k0.js";import"./preload-helper-PPVm8Dsz.js";import"./createLucideIcon-bxHlAGR8.js";const V=o.createContext(null);function k(){const a=o.useContext(V);if(!a)throw new Error("useNavigation must be used within a NavigationProvider");return a}const C=o.forwardRef(({items:a,variant:s="pills",size:t="md",showIcons:f=!0,centered:c=!1,className:y,...w},j)=>{const{currentPage:A,navigate:S}=k(),I={sm:"text-xs px-3 py-1.5 gap-1.5",md:"text-sm px-4 py-2 gap-2",lg:"text-base px-5 py-2.5 gap-2.5"},r={pills:{container:"flex items-center gap-1 p-1 bg-nova-input rounded-full",item:"rounded-full transition-all duration-200 cursor-pointer",active:"bg-accent-primary text-white font-medium shadow-glow",inactive:"text-text-muted hover:text-text-primary hover:bg-nova-hover"},tabs:{container:"flex items-center gap-1 border-b border-border-subtle",item:"border-b-2 border-transparent -mb-px transition-all duration-200 cursor-pointer",active:"border-accent-primary text-accent-primary font-medium",inactive:"text-text-muted hover:text-text-primary hover:border-border-hover"},underline:{container:"flex items-center gap-4",item:"border-b-2 border-transparent pb-2 transition-all duration-200 cursor-pointer",active:"border-accent-primary text-text-primary font-medium",inactive:"text-text-muted hover:text-text-primary"}}[s];return e.jsx("nav",{ref:j,className:l(r.container,c&&"justify-center",y),...w,children:a.map(n=>{const d=A===n.page,q=n.icon;return e.jsxs("button",{onClick:()=>!n.disabled&&S(n.page),className:l("flex items-center",I[t],r.item,d?r.active:r.inactive,n.disabled&&"opacity-50 pointer-events-none"),"aria-current":d?"page":void 0,children:[f&&q&&e.jsx(q,{className:l(t==="sm"&&"h-3.5 w-3.5",t==="md"&&"h-4 w-4",t==="lg"&&"h-5 w-5")}),e.jsx("span",{children:n.label}),n.badge!==void 0&&e.jsx("span",{className:l("ml-1 px-1.5 py-0.5 text-2xs font-medium rounded-full",d?"bg-white/20 text-white":"bg-accent-primary/20 text-accent-primary"),children:n.badge})]},n.id)})})});C.displayName="TopNavigation";const i=o.forwardRef(({tabs:a,activeTab:s,onChange:t,variant:f="pills",size:c="md",showIcons:y=!0,className:w,...j},A)=>{const S={sm:"text-xs px-3 py-1.5 gap-1.5",md:"text-sm px-4 py-2 gap-2",lg:"text-base px-5 py-2.5 gap-2.5"},b={pills:{container:"flex items-center gap-1 p-1 bg-nova-input rounded-full",item:"rounded-full transition-all duration-200 cursor-pointer",active:"bg-accent-primary text-white font-medium shadow-glow",inactive:"text-text-muted hover:text-text-primary hover:bg-nova-hover"},tabs:{container:"flex items-center gap-1 border-b border-border-subtle",item:"border-b-2 border-transparent -mb-px transition-all duration-200 cursor-pointer",active:"border-accent-primary text-accent-primary font-medium",inactive:"text-text-muted hover:text-text-primary hover:border-border-hover"},underline:{container:"flex items-center gap-4",item:"border-b-2 border-transparent pb-2 transition-all duration-200 cursor-pointer",active:"border-accent-primary text-text-primary font-medium",inactive:"text-text-muted hover:text-text-primary"}}[f];return e.jsx("div",{ref:A,role:"tablist",className:l(b.container,w),...j,children:a.map(r=>{const n=r.id===s,d=r.icon;return e.jsxs("button",{role:"tab","aria-selected":n,onClick:()=>!r.disabled&&t(r.id),className:l("flex items-center",S[c],b.item,n?b.active:b.inactive,r.disabled&&"opacity-50 cursor-not-allowed"),children:[y&&d&&e.jsx(d,{className:l(c==="sm"&&"h-3.5 w-3.5",c==="md"&&"h-4 w-4",c==="lg"&&"h-5 w-5")}),e.jsx("span",{children:r.label})]},r.id)})})});i.displayName="TabNavigation";C.__docgenInfo={description:"",methods:[],displayName:"TopNavigation",props:{items:{required:!0,tsType:{name:"Array",elements:[{name:"NavItem"}],raw:"NavItem[]"},description:"Navigation items"},variant:{required:!1,tsType:{name:"union",raw:"'pills' | 'tabs' | 'underline'",elements:[{name:"literal",value:"'pills'"},{name:"literal",value:"'tabs'"},{name:"literal",value:"'underline'"}]},description:"Visual variant",defaultValue:{value:"'pills'",computed:!1}},size:{required:!1,tsType:{name:"union",raw:"'sm' | 'md' | 'lg'",elements:[{name:"literal",value:"'sm'"},{name:"literal",value:"'md'"},{name:"literal",value:"'lg'"}]},description:"Size",defaultValue:{value:"'md'",computed:!1}},showIcons:{required:!1,tsType:{name:"boolean"},description:"Show icons",defaultValue:{value:"true",computed:!1}},centered:{required:!1,tsType:{name:"boolean"},description:"Center items",defaultValue:{value:"false",computed:!1}}}};i.__docgenInfo={description:"",methods:[],displayName:"TabNavigation",props:{tabs:{required:!0,tsType:{name:"Array",elements:[{name:"TabItem"}],raw:"TabItem[]"},description:""},activeTab:{required:!0,tsType:{name:"string"},description:""},onChange:{required:!0,tsType:{name:"signature",type:"function",raw:"(tabId: string) => void",signature:{arguments:[{type:{name:"string"},name:"tabId"}],return:{name:"void"}}},description:""},variant:{required:!1,tsType:{name:"union",raw:"'pills' | 'tabs' | 'underline'",elements:[{name:"literal",value:"'pills'"},{name:"literal",value:"'tabs'"},{name:"literal",value:"'underline'"}]},description:"",defaultValue:{value:"'pills'",computed:!1}},size:{required:!1,tsType:{name:"union",raw:"'sm' | 'md' | 'lg'",elements:[{name:"literal",value:"'sm'"},{name:"literal",value:"'md'"},{name:"literal",value:"'lg'"}]},description:"",defaultValue:{value:"'md'",computed:!1}},showIcons:{required:!1,tsType:{name:"boolean"},description:"",defaultValue:{value:"true",computed:!1}}},composes:["Omit"]};const M={title:"Organisms/TopNavigation",component:C,parameters:{layout:"centered"},tags:["autodocs"],argTypes:{variant:{control:"select",options:["pills","tabs","underline"]},size:{control:"select",options:["sm","md","lg"]},showIcons:{control:"boolean"},centered:{control:"boolean"}}},m={parameters:{docs:{description:{story:"TopNavigation requires NavigationContext to function. This is a placeholder showing the component structure."}}},render:()=>e.jsx("div",{className:"p-8 bg-nova-bg rounded-lg",children:e.jsx("p",{className:"text-text-muted text-sm mb-4",children:"TopNavigation requires NavigationContext. Use TabNavigation for standalone usage."})})},v={render:()=>{const[a,s]=o.useState("projects"),t=[{id:"overview",label:"Overview"},{id:"projects",label:"Projects"},{id:"tasks",label:"Tasks"},{id:"settings",label:"Settings"}];return e.jsx(i,{tabs:t,activeTab:a,onChange:s,variant:"pills"})}},u={render:()=>{const[a,s]=o.useState("code"),t=[{id:"write",label:"Write"},{id:"preview",label:"Preview"},{id:"code",label:"Code"}];return e.jsx("div",{className:"w-80 border-b border-border-subtle",children:e.jsx(i,{tabs:t,activeTab:a,onChange:s,variant:"tabs"})})}},p={render:()=>{const[a,s]=o.useState("details"),t=[{id:"details",label:"Details"},{id:"activity",label:"Activity"},{id:"comments",label:"Comments"},{id:"files",label:"Files"}];return e.jsx(i,{tabs:t,activeTab:a,onChange:s,variant:"underline"})}},g={render:()=>{const[a,s]=o.useState("home"),t=[{id:"home",label:"Home",icon:P},{id:"projects",label:"Projects",icon:z},{id:"team",label:"Team",icon:D},{id:"settings",label:"Settings",icon:U}];return e.jsx(i,{tabs:t,activeTab:a,onChange:s,variant:"pills",showIcons:!0})}},x={render:()=>{const[a,s]=o.useState("tab1"),t=[{id:"tab1",label:"Small"},{id:"tab2",label:"Medium"},{id:"tab3",label:"Large"}];return e.jsxs("div",{className:"space-y-6",children:[e.jsx(i,{tabs:t,activeTab:a,onChange:s,variant:"pills",size:"sm"}),e.jsx(i,{tabs:t,activeTab:a,onChange:s,variant:"pills",size:"md"}),e.jsx(i,{tabs:t,activeTab:a,onChange:s,variant:"pills",size:"lg"})]})}},T={render:()=>{const[a,s]=o.useState("active"),t=[{id:"active",label:"Active"},{id:"disabled",label:"Disabled",disabled:!0},{id:"another",label:"Another"}];return e.jsx(i,{tabs:t,activeTab:a,onChange:s,variant:"pills"})}},h={render:()=>{const[a,s]=o.useState("overview"),t=[{id:"overview",label:"Overview",icon:P},{id:"projects",label:"Projects",icon:z},{id:"team",label:"Team",icon:D}];return e.jsxs("div",{className:"space-y-8",children:[e.jsxs("div",{children:[e.jsx("h4",{className:"text-text-muted text-sm mb-3",children:"Pills"}),e.jsx(i,{tabs:t,activeTab:a,onChange:s,variant:"pills",showIcons:!0})]}),e.jsxs("div",{children:[e.jsx("h4",{className:"text-text-muted text-sm mb-3",children:"Tabs"}),e.jsx("div",{className:"border-b border-border-subtle",children:e.jsx(i,{tabs:t,activeTab:a,onChange:s,variant:"tabs",showIcons:!0})})]}),e.jsxs("div",{children:[e.jsx("h4",{className:"text-text-muted text-sm mb-3",children:"Underline"}),e.jsx(i,{tabs:t,activeTab:a,onChange:s,variant:"underline",showIcons:!0})]})]})}},N={render:()=>{const[a,s]=o.useState("details"),t=[{id:"details",label:"Details"},{id:"activity",label:"Activity",badge:5},{id:"comments",label:"Comments"}];return e.jsxs("div",{className:"w-96 border border-border-subtle rounded-lg bg-nova-bg overflow-hidden",children:[e.jsxs("header",{className:"p-4 border-b border-border-subtle",children:[e.jsx("h3",{className:"text-white font-medium mb-4",children:"Task #123"}),e.jsx(i,{tabs:t,activeTab:a,onChange:s,variant:"tabs",size:"sm"})]}),e.jsx("div",{className:"p-4",children:e.jsxs("p",{className:"text-text-muted text-sm",children:["Active tab: ",e.jsx("span",{className:"text-white",children:a})]})})]})}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'TopNavigation requires NavigationContext to function. This is a placeholder showing the component structure.'
      }
    }
  },
  render: () => <div className="p-8 bg-nova-bg rounded-lg">
      <p className="text-text-muted text-sm mb-4">
        TopNavigation requires NavigationContext. Use TabNavigation for standalone usage.
      </p>
    </div>
}`,...m.parameters?.docs?.source}}};v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  render: () => {
    const [activeTab, setActiveTab] = useState('projects');
    const tabs = [{
      id: 'overview',
      label: 'Overview'
    }, {
      id: 'projects',
      label: 'Projects'
    }, {
      id: 'tasks',
      label: 'Tasks'
    }, {
      id: 'settings',
      label: 'Settings'
    }];
    return <TabNavigation tabs={tabs} activeTab={activeTab} onChange={setActiveTab} variant="pills" />;
  }
}`,...v.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => {
    const [activeTab, setActiveTab] = useState('code');
    const tabs = [{
      id: 'write',
      label: 'Write'
    }, {
      id: 'preview',
      label: 'Preview'
    }, {
      id: 'code',
      label: 'Code'
    }];
    return <div className="w-80 border-b border-border-subtle">
        <TabNavigation tabs={tabs} activeTab={activeTab} onChange={setActiveTab} variant="tabs" />
      </div>;
  }
}`,...u.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: () => {
    const [activeTab, setActiveTab] = useState('details');
    const tabs = [{
      id: 'details',
      label: 'Details'
    }, {
      id: 'activity',
      label: 'Activity'
    }, {
      id: 'comments',
      label: 'Comments'
    }, {
      id: 'files',
      label: 'Files'
    }];
    return <TabNavigation tabs={tabs} activeTab={activeTab} onChange={setActiveTab} variant="underline" />;
  }
}`,...p.parameters?.docs?.source}}};g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  render: () => {
    const [activeTab, setActiveTab] = useState('home');
    const tabs = [{
      id: 'home',
      label: 'Home',
      icon: Home
    }, {
      id: 'projects',
      label: 'Projects',
      icon: FileText
    }, {
      id: 'team',
      label: 'Team',
      icon: Users
    }, {
      id: 'settings',
      label: 'Settings',
      icon: Settings
    }];
    return <TabNavigation tabs={tabs} activeTab={activeTab} onChange={setActiveTab} variant="pills" showIcons />;
  }
}`,...g.parameters?.docs?.source}}};x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  render: () => {
    const [activeTab, setActiveTab] = useState('tab1');
    const tabs = [{
      id: 'tab1',
      label: 'Small'
    }, {
      id: 'tab2',
      label: 'Medium'
    }, {
      id: 'tab3',
      label: 'Large'
    }];
    return <div className="space-y-6">
        <TabNavigation tabs={tabs} activeTab={activeTab} onChange={setActiveTab} variant="pills" size="sm" />
        <TabNavigation tabs={tabs} activeTab={activeTab} onChange={setActiveTab} variant="pills" size="md" />
        <TabNavigation tabs={tabs} activeTab={activeTab} onChange={setActiveTab} variant="pills" size="lg" />
      </div>;
  }
}`,...x.parameters?.docs?.source}}};T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`{
  render: () => {
    const [activeTab, setActiveTab] = useState('active');
    const tabs = [{
      id: 'active',
      label: 'Active'
    }, {
      id: 'disabled',
      label: 'Disabled',
      disabled: true
    }, {
      id: 'another',
      label: 'Another'
    }];
    return <TabNavigation tabs={tabs} activeTab={activeTab} onChange={setActiveTab} variant="pills" />;
  }
}`,...T.parameters?.docs?.source}}};h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  render: () => {
    const [activeTab, setActiveTab] = useState('overview');
    const tabs = [{
      id: 'overview',
      label: 'Overview',
      icon: Home
    }, {
      id: 'projects',
      label: 'Projects',
      icon: FileText
    }, {
      id: 'team',
      label: 'Team',
      icon: Users
    }];
    return <div className="space-y-8">
        <div>
          <h4 className="text-text-muted text-sm mb-3">Pills</h4>
          <TabNavigation tabs={tabs} activeTab={activeTab} onChange={setActiveTab} variant="pills" showIcons />
        </div>
        
        <div>
          <h4 className="text-text-muted text-sm mb-3">Tabs</h4>
          <div className="border-b border-border-subtle">
            <TabNavigation tabs={tabs} activeTab={activeTab} onChange={setActiveTab} variant="tabs" showIcons />
          </div>
        </div>
        
        <div>
          <h4 className="text-text-muted text-sm mb-3">Underline</h4>
          <TabNavigation tabs={tabs} activeTab={activeTab} onChange={setActiveTab} variant="underline" showIcons />
        </div>
      </div>;
  }
}`,...h.parameters?.docs?.source}}};N.parameters={...N.parameters,docs:{...N.parameters?.docs,source:{originalSource:`{
  render: () => {
    const [activeTab, setActiveTab] = useState('details');
    const tabs = [{
      id: 'details',
      label: 'Details'
    }, {
      id: 'activity',
      label: 'Activity',
      badge: 5
    }, {
      id: 'comments',
      label: 'Comments'
    }];
    return <div className="w-96 border border-border-subtle rounded-lg bg-nova-bg overflow-hidden">
        <header className="p-4 border-b border-border-subtle">
          <h3 className="text-white font-medium mb-4">Task #123</h3>
          <TabNavigation tabs={tabs} activeTab={activeTab} onChange={setActiveTab} variant="tabs" size="sm" />
        </header>
        <div className="p-4">
          <p className="text-text-muted text-sm">
            Active tab: <span className="text-white">{activeTab}</span>
          </p>
        </div>
      </div>;
  }
}`,...N.parameters?.docs?.source}}};const B=["Default","TabNavigationPills","TabNavigationTabs","TabNavigationUnderline","TabNavigationWithIcons","TabNavigationSizes","TabNavigationDisabled","TabNavigationAllVariants","InContext"];export{m as Default,N as InContext,h as TabNavigationAllVariants,T as TabNavigationDisabled,v as TabNavigationPills,x as TabNavigationSizes,u as TabNavigationTabs,p as TabNavigationUnderline,g as TabNavigationWithIcons,B as __namedExportsOrder,M as default};
