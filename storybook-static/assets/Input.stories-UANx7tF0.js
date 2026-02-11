import{j as e}from"./cn-B2basOrb.js";import{I as a,S,T as N}from"./Input-DF3wYr25.js";import{r as w}from"./iframe-BOPWtB8I.js";import{S as h}from"./send-D8StIwBK.js";import{H as I}from"./hash-CDMQ_8vb.js";import{c as x}from"./createLucideIcon-bxHlAGR8.js";import"./index-D0ndif8a.js";import"./search-C8DXhTw9.js";import"./x-ERcmw9PN.js";import"./preload-helper-PPVm8Dsz.js";const f=[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",key:"1nclc0"}],["circle",{cx:"12",cy:"12",r:"3",key:"1v7zrd"}]],j=x("eye",f);const y=[["path",{d:"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7",key:"132q7q"}],["rect",{x:"2",y:"4",width:"20",height:"16",rx:"2",key:"izxlao"}]],b=x("mail",y),B={title:"Atoms/Input",component:a,tags:["autodocs"],argTypes:{variant:{control:"select",options:["default","outline","ghost"]},inputSize:{control:"select",options:["sm","md","lg","xl"]},disabled:{control:"boolean"}}},r={args:{placeholder:"Enter message...",variant:"default"}},s={args:{placeholder:"Enter message...",variant:"outline"}},t={args:{placeholder:"Search...",variant:"ghost"}},o={args:{placeholder:"Email address",startIcon:e.jsx(b,{className:"h-4 w-4"})}},n={args:{placeholder:"Password",type:"password",endIcon:e.jsx(j,{className:"h-4 w-4 cursor-pointer hover:text-text-primary transition-colors"})}},c={args:{placeholder:"Channel name",startIcon:e.jsx(I,{className:"h-4 w-4"}),endIcon:e.jsx(h,{className:"h-4 w-4 cursor-pointer hover:text-accent-primary transition-colors"})}},l={args:{placeholder:"Disabled input",disabled:!0}},i={render:()=>e.jsxs("div",{className:"flex flex-col gap-4 w-80",children:[e.jsx(a,{inputSize:"sm",placeholder:"Small input"}),e.jsx(a,{inputSize:"md",placeholder:"Medium input"}),e.jsx(a,{inputSize:"lg",placeholder:"Large input"}),e.jsx(a,{inputSize:"xl",placeholder:"Extra large input"})]})},d={render:()=>{const[g,u]=w.useState("");return e.jsx("div",{className:"w-80",children:e.jsx(S,{placeholder:"Search logs or agents...",value:g,onChange:v=>u(v.target.value),onClear:()=>u("")})})}},p={render:()=>e.jsx("div",{className:"w-96",children:e.jsx(N,{placeholder:"Enter agent directive...",rows:4})})},m={render:()=>e.jsxs("div",{className:"w-full max-w-2xl bg-nova-bg-secondary p-4 rounded-lg",children:[e.jsxs("div",{className:"relative",children:[e.jsx(a,{placeholder:"Message #general-ops",className:"pr-20"}),e.jsxs("div",{className:"absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1",children:[e.jsx("button",{className:"p-1.5 text-text-muted hover:text-text-primary transition-colors",children:e.jsx("svg",{className:"h-5 w-5",fill:"none",viewBox:"0 0 24 24",stroke:"currentColor",children:e.jsx("path",{strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:2,d:"M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"})})}),e.jsx("button",{className:"p-1.5 text-text-muted hover:text-accent-primary transition-colors",children:e.jsx(h,{className:"h-5 w-5"})})]})]}),e.jsx("p",{className:"text-xs text-text-muted mt-2",children:"Use @ to mention an agent • Use / for commands"})]})};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  args: {
    placeholder: 'Enter message...',
    variant: 'default'
  }
}`,...r.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    placeholder: 'Enter message...',
    variant: 'outline'
  }
}`,...s.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  args: {
    placeholder: 'Search...',
    variant: 'ghost'
  }
}`,...t.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    placeholder: 'Email address',
    startIcon: <Mail className="h-4 w-4" />
  }
}`,...o.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  args: {
    placeholder: 'Password',
    type: 'password',
    endIcon: <Eye className="h-4 w-4 cursor-pointer hover:text-text-primary transition-colors" />
  }
}`,...n.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    placeholder: 'Channel name',
    startIcon: <Hash className="h-4 w-4" />,
    endIcon: <Send className="h-4 w-4 cursor-pointer hover:text-accent-primary transition-colors" />
  }
}`,...c.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    placeholder: 'Disabled input',
    disabled: true
  }
}`,...l.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex flex-col gap-4 w-80">
      <Input inputSize="sm" placeholder="Small input" />
      <Input inputSize="md" placeholder="Medium input" />
      <Input inputSize="lg" placeholder="Large input" />
      <Input inputSize="xl" placeholder="Extra large input" />
    </div>
}`,...i.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: () => {
    const [value, setValue] = useState('');
    return <div className="w-80">
        <SearchInput placeholder="Search logs or agents..." value={value} onChange={e => setValue(e.target.value)} onClear={() => setValue('')} />
      </div>;
  }
}`,...d.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: () => <div className="w-96">
      <Textarea placeholder="Enter agent directive..." rows={4} />
    </div>
}`,...p.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render: () => <div className="w-full max-w-2xl bg-nova-bg-secondary p-4 rounded-lg">
      <div className="relative">
        <Input placeholder="Message #general-ops" className="pr-20" />
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
          <button className="p-1.5 text-text-muted hover:text-text-primary transition-colors">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>
          <button className="p-1.5 text-text-muted hover:text-accent-primary transition-colors">
            <Send className="h-5 w-5" />
          </button>
        </div>
      </div>
      <p className="text-xs text-text-muted mt-2">Use @ to mention an agent • Use / for commands</p>
    </div>
}`,...m.parameters?.docs?.source}}};const U=["Default","Outline","Ghost","WithStartIcon","WithEndIcon","WithBothIcons","Disabled","AllSizes","SearchInputDefault","TextareaDefault","ChatInput"];export{i as AllSizes,m as ChatInput,r as Default,l as Disabled,t as Ghost,s as Outline,d as SearchInputDefault,p as TextareaDefault,c as WithBothIcons,n as WithEndIcon,o as WithStartIcon,U as __namedExportsOrder,B as default};
