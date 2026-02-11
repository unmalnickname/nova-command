import{j as e,c as i}from"./cn-B2basOrb.js";import{r as S}from"./iframe-BOPWtB8I.js";import{B as j}from"./Button-qO55PykB.js";import{c as k}from"./createLucideIcon-bxHlAGR8.js";import{M as z}from"./mic-DDEcfBCs.js";import{U as w}from"./users-B7CKlljb.js";import{F as A}from"./file-text-CvV1YW7I.js";import{B as I}from"./bot-Cn_txRPx.js";import{M as V}from"./message-square-B6pbYyS-.js";import{P as T}from"./plus-Ch_rs1I_.js";import"./preload-helper-PPVm8Dsz.js";import"./index-Cuxsix0n.js";import"./index-D0ndif8a.js";const q=[["path",{d:"M12 10v6",key:"1bos4e"}],["path",{d:"M9 13h6",key:"1uhe8q"}],["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z",key:"1kt360"}]],F=k("folder-plus",q);const W=[["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z",key:"1kt360"}]],C=k("folder",W),r=S.forwardRef(({icon:x=C,title:f,description:d,action:s,secondaryAction:a,size:n="md",variant:N="default",className:E,...P},M)=>{const o={sm:{container:"py-6 px-4",iconWrapper:"w-10 h-10 mb-3",icon:"w-5 h-5",title:"text-sm",description:"text-xs"},md:{container:"py-10 px-6",iconWrapper:"w-14 h-14 mb-4",icon:"w-7 h-7",title:"text-base",description:"text-sm"},lg:{container:"py-16 px-8",iconWrapper:"w-20 h-20 mb-6",icon:"w-10 h-10",title:"text-lg",description:"text-base"}}[n];return e.jsxs("div",{ref:M,className:i("flex flex-col items-center text-center",o.container,N==="centered"&&"justify-center h-full",N==="inline"&&"py-4",E),...P,children:[e.jsx("div",{className:i("rounded-full bg-nova-input flex items-center justify-center",o.iconWrapper),children:e.jsx(x,{className:i("text-text-muted",o.icon)})}),e.jsx("h3",{className:i("font-medium text-text-primary mb-1",o.title),children:f}),d&&e.jsx("p",{className:i("text-text-muted max-w-sm mb-4",o.description),children:d}),(s||a)&&e.jsxs("div",{className:"flex items-center gap-3 mt-2",children:[s&&e.jsxs(j,{variant:s.variant||"primary",size:n==="lg"?"md":"sm",onClick:s.onClick,children:[s.icon&&e.jsx(s.icon,{className:"w-4 h-4 mr-1.5"}),s.label]}),a&&e.jsxs(j,{variant:a.variant||"ghost",size:n==="lg"?"md":"sm",onClick:a.onClick,children:[a.icon&&e.jsx(a.icon,{className:"w-4 h-4 mr-1.5"}),a.label]})]})]})});r.displayName="EmptyState";const _={noMessages:{icon:V,title:"No messages yet",description:"Start the conversation by sending a message."},noAgents:{icon:I,title:"No agents available",description:"Spawn an agent to get started with your tasks."},noFiles:{icon:C,title:"No files yet",description:"Upload files or create new documents to get started."},noTasks:{icon:A,title:"No tasks yet",description:"Create a task to start organizing your work."},noMembers:{icon:w,title:"No members online",description:"Invite team members to collaborate."},noVoice:{icon:z,title:"No one in voice",description:"Join the voice channel to start a conversation."}},t=S.forwardRef(({preset:x,title:f,description:d,...s},a)=>{const n=_[x];return e.jsx(r,{ref:a,icon:n.icon,title:f||n.title,description:d||n.description,...s})});t.displayName="PresetEmptyState";r.__docgenInfo={description:"",methods:[],displayName:"EmptyState",props:{icon:{required:!1,tsType:{name:"LucideIcon"},description:"Icon to display",defaultValue:{value:"Folder",computed:!0}},title:{required:!0,tsType:{name:"string"},description:"Title text"},description:{required:!1,tsType:{name:"string"},description:"Description text"},action:{required:!1,tsType:{name:"EmptyStateAction"},description:"Primary action button"},secondaryAction:{required:!1,tsType:{name:"EmptyStateAction"},description:"Secondary action"},size:{required:!1,tsType:{name:"union",raw:"'sm' | 'md' | 'lg'",elements:[{name:"literal",value:"'sm'"},{name:"literal",value:"'md'"},{name:"literal",value:"'lg'"}]},description:"Size variant",defaultValue:{value:"'md'",computed:!1}},variant:{required:!1,tsType:{name:"union",raw:"'default' | 'centered' | 'inline'",elements:[{name:"literal",value:"'default'"},{name:"literal",value:"'centered'"},{name:"literal",value:"'inline'"}]},description:"Visual variant",defaultValue:{value:"'default'",computed:!1}}}};t.__docgenInfo={description:"",methods:[],displayName:"PresetEmptyState",props:{preset:{required:!0,tsType:{name:"union",raw:"keyof typeof presets",elements:[{name:"literal",value:"noMessages"},{name:"literal",value:"noAgents"},{name:"literal",value:"noFiles"},{name:"literal",value:"noTasks"},{name:"literal",value:"noMembers"},{name:"literal",value:"noVoice"}]},description:""},title:{required:!1,tsType:{name:"string"},description:"Override title"},description:{required:!1,tsType:{name:"string"},description:"Override description"}},composes:["Omit"]};const X={title:"Molecules/EmptyState",component:r,parameters:{layout:"centered"},tags:["autodocs"],argTypes:{size:{control:"select",options:["sm","md","lg"]},variant:{control:"select",options:["default","centered","inline"]}}},l={args:{title:"No items yet",description:"Get started by creating your first item."}},c={args:{title:"No files yet",description:"Upload files or create new documents to get started.",action:{label:"Upload File",onClick:()=>{},icon:F,variant:"primary"}}},m={args:{title:"No team members",description:"Invite team members to collaborate on this project.",action:{label:"Invite Members",onClick:()=>{},icon:w,variant:"primary"},secondaryAction:{label:"Learn More",onClick:()=>{},variant:"ghost"}}},p={render:()=>e.jsxs("div",{className:"space-y-8",children:[e.jsx(r,{size:"sm",title:"Small empty state",description:"This is a compact version."}),e.jsx(r,{size:"md",title:"Medium empty state",description:"This is the default size."}),e.jsx(r,{size:"lg",title:"Large empty state",description:"This is the full-size version for prominent displays."})]})},u={render:()=>e.jsxs("div",{className:"space-y-4 w-96",children:[e.jsx("div",{className:"h-48 border border-border-subtle rounded-lg bg-nova-secondary/30",children:e.jsx(r,{variant:"default",title:"Default variant",description:"Standard padding and layout."})}),e.jsx("div",{className:"h-48 border border-border-subtle rounded-lg bg-nova-secondary/30",children:e.jsx(r,{variant:"centered",title:"Centered variant",description:"Vertically centered within container."})}),e.jsx("div",{className:"border border-border-subtle rounded-lg bg-nova-secondary/30",children:e.jsx(r,{variant:"inline",title:"Inline variant",description:"Reduced padding for inline use."})})]})},b={args:{title:"Create a project",description:"Start by creating your first project to organize your work.",icon:T,action:{label:"New Project",onClick:()=>{},variant:"primary"}}},v={render:()=>e.jsxs("div",{className:"space-y-4 w-80",children:[e.jsx("div",{className:"border border-border-subtle rounded-lg bg-nova-secondary/30",children:e.jsx(t,{preset:"noMessages"})}),e.jsx("div",{className:"border border-border-subtle rounded-lg bg-nova-secondary/30",children:e.jsx(t,{preset:"noAgents"})}),e.jsx("div",{className:"border border-border-subtle rounded-lg bg-nova-secondary/30",children:e.jsx(t,{preset:"noFiles"})}),e.jsx("div",{className:"border border-border-subtle rounded-lg bg-nova-secondary/30",children:e.jsx(t,{preset:"noTasks"})}),e.jsx("div",{className:"border border-border-subtle rounded-lg bg-nova-secondary/30",children:e.jsx(t,{preset:"noMembers"})}),e.jsx("div",{className:"border border-border-subtle rounded-lg bg-nova-secondary/30",children:e.jsx(t,{preset:"noVoice"})})]})},g={render:()=>e.jsx("div",{className:"w-80 border border-border-subtle rounded-lg bg-nova-secondary/30",children:e.jsx(t,{preset:"noAgents",action:{label:"Spawn Agent",onClick:()=>alert("Spawning agent..."),variant:"primary"}})})},y={render:()=>e.jsx("div",{className:"w-80 border border-border-subtle rounded-lg bg-nova-secondary/30",children:e.jsx(t,{preset:"noTasks",title:"No pending tasks",description:"All tasks have been completed. Great job!",action:{label:"Create New Task",onClick:()=>{},variant:"secondary"}})})},h={render:()=>e.jsxs("div",{className:"w-96 h-64 border border-border-subtle rounded-lg bg-nova-bg flex flex-col",children:[e.jsx("header",{className:"p-3 border-b border-border-subtle bg-nova-secondary/50",children:e.jsx("h3",{className:"text-sm font-medium text-white",children:"Tasks"})}),e.jsx("div",{className:"flex-1",children:e.jsx(r,{variant:"centered",size:"md",title:"No tasks assigned",description:"You don't have any tasks in this project yet.",action:{label:"Create Task",onClick:()=>{},icon:T,variant:"primary"}})})]})};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    title: 'No items yet',
    description: 'Get started by creating your first item.'
  }
}`,...l.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    title: 'No files yet',
    description: 'Upload files or create new documents to get started.',
    action: {
      label: 'Upload File',
      onClick: () => {},
      icon: FolderPlus,
      variant: 'primary'
    }
  }
}`,...c.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    title: 'No team members',
    description: 'Invite team members to collaborate on this project.',
    action: {
      label: 'Invite Members',
      onClick: () => {},
      icon: Users,
      variant: 'primary'
    },
    secondaryAction: {
      label: 'Learn More',
      onClick: () => {},
      variant: 'ghost'
    }
  }
}`,...m.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: () => <div className="space-y-8">
      <EmptyState size="sm" title="Small empty state" description="This is a compact version." />
      <EmptyState size="md" title="Medium empty state" description="This is the default size." />
      <EmptyState size="lg" title="Large empty state" description="This is the full-size version for prominent displays." />
    </div>
}`,...p.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => <div className="space-y-4 w-96">
      <div className="h-48 border border-border-subtle rounded-lg bg-nova-secondary/30">
        <EmptyState variant="default" title="Default variant" description="Standard padding and layout." />
      </div>
      <div className="h-48 border border-border-subtle rounded-lg bg-nova-secondary/30">
        <EmptyState variant="centered" title="Centered variant" description="Vertically centered within container." />
      </div>
      <div className="border border-border-subtle rounded-lg bg-nova-secondary/30">
        <EmptyState variant="inline" title="Inline variant" description="Reduced padding for inline use." />
      </div>
    </div>
}`,...u.parameters?.docs?.source}}};b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  args: {
    title: 'Create a project',
    description: 'Start by creating your first project to organize your work.',
    icon: Plus,
    action: {
      label: 'New Project',
      onClick: () => {},
      variant: 'primary'
    }
  }
}`,...b.parameters?.docs?.source}}};v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  render: () => <div className="space-y-4 w-80">
      <div className="border border-border-subtle rounded-lg bg-nova-secondary/30">
        <PresetEmptyState preset="noMessages" />
      </div>
      <div className="border border-border-subtle rounded-lg bg-nova-secondary/30">
        <PresetEmptyState preset="noAgents" />
      </div>
      <div className="border border-border-subtle rounded-lg bg-nova-secondary/30">
        <PresetEmptyState preset="noFiles" />
      </div>
      <div className="border border-border-subtle rounded-lg bg-nova-secondary/30">
        <PresetEmptyState preset="noTasks" />
      </div>
      <div className="border border-border-subtle rounded-lg bg-nova-secondary/30">
        <PresetEmptyState preset="noMembers" />
      </div>
      <div className="border border-border-subtle rounded-lg bg-nova-secondary/30">
        <PresetEmptyState preset="noVoice" />
      </div>
    </div>
}`,...v.parameters?.docs?.source}}};g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  render: () => <div className="w-80 border border-border-subtle rounded-lg bg-nova-secondary/30">
      <PresetEmptyState preset="noAgents" action={{
      label: 'Spawn Agent',
      onClick: () => alert('Spawning agent...'),
      variant: 'primary'
    }} />
    </div>
}`,...g.parameters?.docs?.source}}};y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  render: () => <div className="w-80 border border-border-subtle rounded-lg bg-nova-secondary/30">
      <PresetEmptyState preset="noTasks" title="No pending tasks" description="All tasks have been completed. Great job!" action={{
      label: 'Create New Task',
      onClick: () => {},
      variant: 'secondary'
    }} />
    </div>
}`,...y.parameters?.docs?.source}}};h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  render: () => <div className="w-96 h-64 border border-border-subtle rounded-lg bg-nova-bg flex flex-col">
      <header className="p-3 border-b border-border-subtle bg-nova-secondary/50">
        <h3 className="text-sm font-medium text-white">Tasks</h3>
      </header>
      <div className="flex-1">
        <EmptyState variant="centered" size="md" title="No tasks assigned" description="You don't have any tasks in this project yet." action={{
        label: 'Create Task',
        onClick: () => {},
        icon: Plus,
        variant: 'primary'
      }} />
      </div>
    </div>
}`,...h.parameters?.docs?.source}}};const ee=["Default","WithAction","WithTwoActions","Sizes","Variants","CustomIcon","Presets","PresetWithAction","PresetWithCustomText","InContext"];export{b as CustomIcon,l as Default,h as InContext,g as PresetWithAction,y as PresetWithCustomText,v as Presets,p as Sizes,u as Variants,c as WithAction,m as WithTwoActions,ee as __namedExportsOrder,X as default};
