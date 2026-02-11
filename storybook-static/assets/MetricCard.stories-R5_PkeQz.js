import{j as e}from"./cn-B2basOrb.js";import{M as a,a as s,A as v,b as r}from"./MetricCard-BQtlPUYw.js";import{c as g}from"./createLucideIcon-bxHlAGR8.js";import{U as p}from"./users-B7CKlljb.js";import{Z as h}from"./zap-CGQfLm5o.js";import{C as x}from"./clock-EOyvPQjs.js";import"./iframe-BOPWtB8I.js";import"./preload-helper-PPVm8Dsz.js";import"./index-D0ndif8a.js";const N=[["line",{x1:"12",x2:"12",y1:"2",y2:"22",key:"7eqyqh"}],["path",{d:"M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6",key:"1b0p4s"}]],j=g("dollar-sign",N),V={title:"Molecules/MetricCard",component:a,tags:["autodocs"],argTypes:{variant:{control:"select",options:["default","glow","transparent"]},size:{control:"select",options:["sm","md","lg"]},trend:{control:"select",options:["up","down","neutral"]}}},t={args:{label:"Total Actions",value:"1,284",subtitle:"24h",trend:"up",trendValue:"+12.4%"}},l={args:{label:"Active Agents",value:12,icon:e.jsx(p,{className:"h-4 w-4"}),subtitle:"Stable"}},n={args:{label:"Response Time",value:"45",unit:"ms",trend:"down",trendValue:"-8%",trendPositive:!1,icon:e.jsx(x,{className:"h-4 w-4"})}},o={args:{label:"System Health",value:"99.9",unit:"%",variant:"glow",trend:"up",trendValue:"+0.2%",icon:e.jsx(v,{className:"h-4 w-4 text-accent-success"})}},c={args:{label:"Token Burn",value:"$127.50",trend:"up",trendValue:"+$12.30",trendPositive:!1,icon:e.jsx(j,{className:"h-4 w-4"}),subtitle:"Today"}},d={render:()=>e.jsxs("div",{className:"grid grid-cols-2 md:grid-cols-4 gap-4",children:[e.jsx(a,{label:"Total Actions",value:"1,284",trend:"up",trendValue:"+12.4%",subtitle:"24h"}),e.jsx(a,{label:"Active Agents",value:12,icon:e.jsx(p,{className:"h-4 w-4"}),subtitle:"Stable"}),e.jsx(a,{label:"Token Usage",value:"847K",trend:"up",trendValue:"+5.2%",trendPositive:!1,icon:e.jsx(h,{className:"h-4 w-4"})}),e.jsx(a,{label:"Avg Response",value:"23",unit:"ms",trend:"down",trendValue:"-15%",trendPositive:!1,icon:e.jsx(x,{className:"h-4 w-4"})})]})},i={render:()=>e.jsxs("div",{className:"bg-nova-card rounded-lg p-4 w-64 border border-border-subtle",children:[e.jsx("h3",{className:"text-sm font-semibold text-text-primary mb-4 uppercase tracking-wide",children:"Fleet Metrics"}),e.jsx(a,{label:"Total Actions (24h)",value:"1,284",trend:"up",trendValue:"+12.4%",variant:"transparent",size:"sm",className:"border-0 p-0 mb-4"}),e.jsxs("div",{className:"border-t border-border-subtle pt-4",children:[e.jsx(s,{label:"Active Agents",value:12}),e.jsx("div",{className:"text-xs text-text-muted mt-1",children:"— Stable"})]})]})},m={render:()=>e.jsxs("div",{className:"bg-nova-card rounded-lg p-4 w-72 border border-border-subtle space-y-3",children:[e.jsx("h3",{className:"text-sm font-semibold text-text-primary mb-2",children:"Live Metrics"}),e.jsx(s,{label:"Tokens",value:"125,847",color:"info"}),e.jsx(s,{label:"Time",value:"2m 34s"}),e.jsx(s,{label:"Model",value:"claude-3-opus"}),e.jsx(s,{label:"Cost",value:"$0.47",color:"warning"})]})},u={render:()=>e.jsxs("div",{className:"bg-nova-card rounded-lg p-4 w-72 border border-border-subtle space-y-4",children:[e.jsx("h3",{className:"text-sm font-semibold text-text-primary",children:"Resource Usage"}),e.jsx(r,{label:"CPU",value:67,color:"primary"}),e.jsx(r,{label:"Memory",value:4.2,max:8,color:"success"}),e.jsx(r,{label:"Storage",value:45,max:96,color:"cyan"}),e.jsx(r,{label:"API Rate",value:892,max:1e3,color:"warning"})]})},b={render:()=>e.jsxs("div",{className:"bg-nova-bg-secondary rounded-lg p-4 w-80 border border-border-subtle",children:[e.jsxs("div",{className:"flex items-center justify-between mb-4",children:[e.jsx("h3",{className:"text-sm font-semibold text-text-primary",children:"Agent Stream"}),e.jsxs("span",{className:"flex items-center gap-1.5",children:[e.jsx("span",{className:"w-2 h-2 bg-accent-success rounded-full animate-pulse"}),e.jsx("span",{className:"text-xs text-accent-success",children:"Live"})]})]}),e.jsxs("div",{className:"grid grid-cols-2 gap-3",children:[e.jsxs("div",{className:"text-center p-3 bg-nova-card rounded border border-border-subtle",children:[e.jsx("div",{className:"text-2xl font-bold text-accent-cyan",children:"125,847"}),e.jsx("div",{className:"text-xs text-text-muted",children:"Tokens"})]}),e.jsxs("div",{className:"text-center p-3 bg-nova-card rounded border border-border-subtle",children:[e.jsx("div",{className:"text-2xl font-bold text-text-primary",children:"2:34"}),e.jsx("div",{className:"text-xs text-text-muted",children:"Elapsed"})]})]}),e.jsxs("div",{className:"mt-4 space-y-2",children:[e.jsx(s,{label:"Model",value:"claude-3-opus"}),e.jsx(s,{label:"Est. Cost",value:"$0.47",color:"warning"})]})]})};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Total Actions',
    value: '1,284',
    subtitle: '24h',
    trend: 'up',
    trendValue: '+12.4%'
  }
}`,...t.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Active Agents',
    value: 12,
    icon: <Users className="h-4 w-4" />,
    subtitle: 'Stable'
  }
}`,...l.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Response Time',
    value: '45',
    unit: 'ms',
    trend: 'down',
    trendValue: '-8%',
    trendPositive: false,
    // down is good for response time
    icon: <Clock className="h-4 w-4" />
  }
}`,...n.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'System Health',
    value: '99.9',
    unit: '%',
    variant: 'glow',
    trend: 'up',
    trendValue: '+0.2%',
    icon: <Activity className="h-4 w-4 text-accent-success" />
  }
}`,...o.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Token Burn',
    value: '$127.50',
    trend: 'up',
    trendValue: '+$12.30',
    trendPositive: false,
    // higher cost is bad
    icon: <DollarSign className="h-4 w-4" />,
    subtitle: 'Today'
  }
}`,...c.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: () => <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <MetricCard label="Total Actions" value="1,284" trend="up" trendValue="+12.4%" subtitle="24h" />
      <MetricCard label="Active Agents" value={12} icon={<Users className="h-4 w-4" />} subtitle="Stable" />
      <MetricCard label="Token Usage" value="847K" trend="up" trendValue="+5.2%" trendPositive={false} icon={<Zap className="h-4 w-4" />} />
      <MetricCard label="Avg Response" value="23" unit="ms" trend="down" trendValue="-15%" trendPositive={false} icon={<Clock className="h-4 w-4" />} />
    </div>
}`,...d.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  render: () => <div className="bg-nova-card rounded-lg p-4 w-64 border border-border-subtle">
      <h3 className="text-sm font-semibold text-text-primary mb-4 uppercase tracking-wide">
        Fleet Metrics
      </h3>
      <MetricCard label="Total Actions (24h)" value="1,284" trend="up" trendValue="+12.4%" variant="transparent" size="sm" className="border-0 p-0 mb-4" />
      <div className="border-t border-border-subtle pt-4">
        <MetricInline label="Active Agents" value={12} />
        <div className="text-xs text-text-muted mt-1">— Stable</div>
      </div>
    </div>
}`,...i.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render: () => <div className="bg-nova-card rounded-lg p-4 w-72 border border-border-subtle space-y-3">
      <h3 className="text-sm font-semibold text-text-primary mb-2">Live Metrics</h3>
      <MetricInline label="Tokens" value="125,847" color="info" />
      <MetricInline label="Time" value="2m 34s" />
      <MetricInline label="Model" value="claude-3-opus" />
      <MetricInline label="Cost" value="$0.47" color="warning" />
    </div>
}`,...m.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => <div className="bg-nova-card rounded-lg p-4 w-72 border border-border-subtle space-y-4">
      <h3 className="text-sm font-semibold text-text-primary">Resource Usage</h3>
      <MetricProgress label="CPU" value={67} color="primary" />
      <MetricProgress label="Memory" value={4.2} max={8} color="success" />
      <MetricProgress label="Storage" value={45} max={96} color="cyan" />
      <MetricProgress label="API Rate" value={892} max={1000} color="warning" />
    </div>
}`,...u.parameters?.docs?.source}}};b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  render: () => <div className="bg-nova-bg-secondary rounded-lg p-4 w-80 border border-border-subtle">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-text-primary">Agent Stream</h3>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 bg-accent-success rounded-full animate-pulse" />
          <span className="text-xs text-accent-success">Live</span>
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="text-center p-3 bg-nova-card rounded border border-border-subtle">
          <div className="text-2xl font-bold text-accent-cyan">125,847</div>
          <div className="text-xs text-text-muted">Tokens</div>
        </div>
        <div className="text-center p-3 bg-nova-card rounded border border-border-subtle">
          <div className="text-2xl font-bold text-text-primary">2:34</div>
          <div className="text-xs text-text-muted">Elapsed</div>
        </div>
      </div>
      <div className="mt-4 space-y-2">
        <MetricInline label="Model" value="claude-3-opus" />
        <MetricInline label="Est. Cost" value="$0.47" color="warning" />
      </div>
    </div>
}`,...b.parameters?.docs?.source}}};const k=["Default","WithIcon","TrendDown","GlowVariant","CostMetric","Dashboard","FleetMetrics","InlineMetrics","ProgressMetrics","AgentStreamMetrics"];export{b as AgentStreamMetrics,c as CostMetric,d as Dashboard,t as Default,i as FleetMetrics,o as GlowVariant,m as InlineMetrics,u as ProgressMetrics,n as TrendDown,l as WithIcon,k as __namedExportsOrder,V as default};
