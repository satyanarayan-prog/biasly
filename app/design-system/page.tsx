import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { BiasMeter } from "@/components/ui/bias-meter";
import { Card } from "@/components/ui/card";

// Reusable SVG Icon Wrapper with 2px stroke and round caps
function SpecIcon({ pathD, viewBox = "0 0 24 24", className = "h-5 w-5" }: { pathD: string; viewBox?: string; className?: string }) {
  return (
    <svg
      viewBox={viewBox}
      aria-hidden="true"
      className={`${className} stroke-current fill-none`}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={pathD} />
    </svg>
  );
}

const specIcons = [
  { name: "Menu", d: "M4 6h16M4 12h16M4 18h16" },
  { name: "Search", d: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" },
  { name: "Bookmark", d: "M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" },
  { name: "Clock", d: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" },
  { name: "Info", d: "M12 16v-4m0-4h.01M22 12a10 10 0 11-20 0 10 10 0 0120 0z" },
  { name: "Upload", d: "M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" },
  { name: "Share / Link", d: "M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" }, // simplified path
  { name: "Calendar", d: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" },
  { name: "Graph", d: "M18 20V10m-6 10V4M6 20v-6" },
  { name: "Tag", d: "M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z" },
  { name: "User", d: "M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" },
  { name: "Bell", d: "M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" },
  { name: "Settings", d: "M4 10h16M4 14h16M9 6v8m6-4v8" },
  { name: "Check", d: "M22 11.08V12a10 10 0 11-5.93-9.14M22 4L12 14.01l-3-3" },
  { name: "Ellipsis", d: "M12 12h.01M8 12h.01M16 12h.01" },
];

export default function DesignSystemPage() {
  return (
    <main className="min-h-screen bg-[#F6F6F6] text-[#0D0D0F] font-sans antialiased p-6 sm:p-10 space-y-10">
      {/* Container to maintain consistency */}
      <div className="max-w-[1280px] mx-auto space-y-8">
        
        {/* BRAND Panel */}
        <section className="bg-white rounded-[12px] border border-[#E5E7EB] p-8 shadow-[0_4px_12px_rgba(0,0,0,0.08)] flex flex-col items-center text-center space-y-6">
          <div className="text-[11px] font-bold tracking-wider text-[#6B7280] uppercase self-start">
            Brand
          </div>
          <div className="py-6 space-y-2">
            <div className="leading-none select-none flex flex-col items-center">
              <div className="text-[3.2rem] font-bold tracking-[-0.07em] text-[#0D0D0F] flex items-center justify-center gap-1">
                {/* Diagonal dot styling to match screenshot */}
                <span className="inline-block w-4 h-4 bg-[#0D0D0F] rounded-sm transform rotate-45 -mr-1"></span>
                Skew
              </div>
              <div className="text-[1.2rem] font-medium tracking-[-0.04em] text-[#6B7280] uppercase">
                News
              </div>
            </div>
            <p className="text-[16px] text-[#6B7280]">
              Balanced news coverage, powered by AI.
            </p>
          </div>
        </section>

        {/* COLORS Panel */}
        <section className="bg-white rounded-[12px] border border-[#E5E7EB] p-8 shadow-[0_4px_12px_rgba(0,0,0,0.08)] space-y-6">
          <div className="text-[11px] font-bold tracking-wider text-[#6B7280] uppercase">
            Colors
          </div>
          
          <div className="space-y-6">
            {/* Primary Colors */}
            <div className="space-y-3">
              <div className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider">Primary</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <div className="h-16 rounded-[8px] bg-[#0D0D0F] border border-black/10"></div>
                  <div>
                    <div className="text-[13px] font-bold">Text Primary</div>
                    <div className="text-[11px] text-[#6B7280]">#0D0D0F</div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-16 rounded-[8px] bg-[#6B7280] border border-black/10"></div>
                  <div>
                    <div className="text-[13px] font-bold">Text Secondary</div>
                    <div className="text-[11px] text-[#6B7280]">#6B7280</div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-16 rounded-[8px] bg-[#F6F6F6] border border-black/10"></div>
                  <div>
                    <div className="text-[13px] font-bold">Surface</div>
                    <div className="text-[11px] text-[#6B7280]">#F6F6F6</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Semantic Colors */}
            <div className="space-y-3">
              <div className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider">Semantic</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <div className="h-16 rounded-[8px] bg-[#B42318] border border-black/10"></div>
                  <div>
                    <div className="text-[13px] font-bold">Left Bias</div>
                    <div className="text-[11px] text-[#6B7280]">#B42318</div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-16 rounded-[8px] bg-[#E5E7EB] border border-black/10"></div>
                  <div>
                    <div className="text-[13px] font-bold">Center</div>
                    <div className="text-[11px] text-[#6B7280]">#E5E7EB</div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-16 rounded-[8px] bg-[#1D4ED8] border border-black/10"></div>
                  <div>
                    <div className="text-[13px] font-bold">Right Bias</div>
                    <div className="text-[11px] text-[#6B7280]">#1D4ED8</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Neutrals Colors */}
            <div className="space-y-3">
              <div className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider">Neutrals</div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <div className="h-16 rounded-[8px] bg-[#FFFFFF] border border-[#E5E7EB]"></div>
                  <div>
                    <div className="text-[13px] font-bold">BG Primary</div>
                    <div className="text-[11px] text-[#6B7280]">#FFFFFF</div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-16 rounded-[8px] bg-[#F0F0F0] border border-[#E5E7EB]"></div>
                  <div>
                    <div className="text-[13px] font-bold">BG Secondary</div>
                    <div className="text-[11px] text-[#6B7280]">#F0F0F0</div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-16 rounded-[8px] bg-[#E5E7EB] border border-[#E5E7EB]"></div>
                  <div>
                    <div className="text-[13px] font-bold">Border</div>
                    <div className="text-[11px] text-[#6B7280]">#E5E7EB</div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-16 rounded-[8px] bg-[#E5E7EB] border border-[#E5E7EB]"></div>
                  <div>
                    <div className="text-[13px] font-bold">Divider</div>
                    <div className="text-[11px] text-[#6B7280]">#E5E7EB</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* TYPOGRAPHY Panel */}
        <section className="bg-white rounded-[12px] border border-[#E5E7EB] p-8 shadow-[0_4px_12px_rgba(0,0,0,0.08)] space-y-6">
          <div className="text-[11px] font-bold tracking-wider text-[#6B7280] uppercase">
            Typography
          </div>

          <div className="overflow-x-auto -mx-6 px-6 sm:mx-0 sm:px-0">
            <div className="min-w-[640px]">
              <div className="border-b border-[#E5E7EB] pb-3 text-caption font-bold text-[#6B7280] uppercase tracking-wider grid grid-cols-12 gap-4">
                <div className="col-span-3">Style</div>
                <div className="col-span-4">Visual Rendering</div>
                <div className="col-span-2 text-right">Size</div>
                <div className="col-span-2 text-right">Weight</div>
                <div className="col-span-1 text-right">LH</div>
              </div>

              <div className="divide-y divide-[#E5E7EB]">
                {/* H1 */}
                <div className="py-4 grid grid-cols-12 gap-4 items-center">
                  <div className="col-span-3 text-[14px] font-bold">H1</div>
                  <div className="col-span-4 text-h1">Page / Screen Title</div>
                  <div className="col-span-2 text-right text-[13px] text-[#6B7280]">32px</div>
                  <div className="col-span-2 text-right text-[13px] text-[#6B7280]">Bold</div>
                  <div className="col-span-1 text-right text-[13px] text-[#6B7280]">1.2</div>
                </div>
                {/* H2 */}
                <div className="py-4 grid grid-cols-12 gap-4 items-center">
                  <div className="col-span-3 text-[14px] font-bold">H2</div>
                  <div className="col-span-4 text-h2">Section Title</div>
                  <div className="col-span-2 text-right text-[13px] text-[#6B7280]">24px</div>
                  <div className="col-span-2 text-right text-[13px] text-[#6B7280]">SemiBold</div>
                  <div className="col-span-1 text-right text-[13px] text-[#6B7280]">1.3</div>
                </div>
                {/* H3 */}
                <div className="py-4 grid grid-cols-12 gap-4 items-center">
                  <div className="col-span-3 text-[14px] font-bold">H3</div>
                  <div className="col-span-4 text-h3">Card / Module Title</div>
                  <div className="col-span-2 text-right text-[13px] text-[#6B7280]">20px</div>
                  <div className="col-span-2 text-right text-[13px] text-[#6B7280]">SemiBold</div>
                  <div className="col-span-1 text-right text-[13px] text-[#6B7280]">1.3</div>
                </div>
                {/* H4 */}
                <div className="py-4 grid grid-cols-12 gap-4 items-center">
                  <div className="col-span-3 text-[14px] font-bold">H4</div>
                  <div className="col-span-4 text-h4">Subheading</div>
                  <div className="col-span-2 text-right text-[13px] text-[#6B7280]">16px</div>
                  <div className="col-span-2 text-right text-[13px] text-[#6B7280]">Medium</div>
                  <div className="col-span-1 text-right text-[13px] text-[#6B7280]">1.4</div>
                </div>
                {/* Body Large */}
                <div className="py-4 grid grid-cols-12 gap-4 items-center">
                  <div className="col-span-3 text-[14px] font-bold">Body Large</div>
                  <div className="col-span-4 text-body-large">Important content</div>
                  <div className="col-span-2 text-right text-[13px] text-[#6B7280]">16px</div>
                  <div className="col-span-2 text-right text-[13px] text-[#6B7280]">Regular</div>
                  <div className="col-span-1 text-right text-[13px] text-[#6B7280]">1.6</div>
                </div>
                {/* Body Medium */}
                <div className="py-4 grid grid-cols-12 gap-4 items-center">
                  <div className="col-span-3 text-[14px] font-bold">Body Medium</div>
                  <div className="col-span-4 text-body-medium">Body text</div>
                  <div className="col-span-2 text-right text-[13px] text-[#6B7280]">14px</div>
                  <div className="col-span-2 text-right text-[13px] text-[#6B7280]">Regular</div>
                  <div className="col-span-1 text-right text-[13px] text-[#6B7280]">1.6</div>
                </div>
                {/* Body Small */}
                <div className="py-4 grid grid-cols-12 gap-4 items-center">
                  <div className="col-span-3 text-[14px] font-bold">Body Small</div>
                  <div className="col-span-4 text-body-small">Supporting text</div>
                  <div className="col-span-2 text-right text-[13px] text-[#6B7280]">13px</div>
                  <div className="col-span-2 text-right text-[13px] text-[#6B7280]">Regular</div>
                  <div className="col-span-1 text-right text-[13px] text-[#6B7280]">1.6</div>
                </div>
                {/* Caption */}
                <div className="py-4 grid grid-cols-12 gap-4 items-center">
                  <div className="col-span-3 text-[14px] font-bold">Caption</div>
                  <div className="col-span-4 text-caption">Labels, meta text</div>
                  <div className="col-span-2 text-right text-[13px] text-[#6B7280]">11px</div>
                  <div className="col-span-2 text-right text-[13px] text-[#6B7280]">Regular</div>
                  <div className="col-span-1 text-right text-[13px] text-[#6B7280]">1.4</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* UI ELEMENTS Panel */}
        <section className="bg-white rounded-[12px] border border-[#E5E7EB] p-8 shadow-[0_4px_12px_rgba(0,0,0,0.08)] space-y-8">
          <div className="text-[11px] font-bold tracking-wider text-[#6B7280] uppercase">
            UI Elements
          </div>

          {/* Buttons States grid */}
          <div className="space-y-4">
            <div className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider">Buttons</div>
            <div className="overflow-x-auto -mx-6 px-6 sm:mx-0 sm:px-0">
              <div className="min-w-[480px] border border-[#E5E7EB] rounded-[8px] overflow-hidden bg-neutral-50/50 p-6 space-y-6">
                <div className="grid grid-cols-3 text-caption font-bold text-[#6B7280] tracking-wider uppercase border-b border-[#E5E7EB] pb-2">
                  <div>Type</div>
                  <div>Default</div>
                  <div>Disabled</div>
                </div>
                <div className="grid grid-cols-3 items-center gap-4">
                  <div className="text-[13px] font-bold">Primary</div>
                  <div><Button variant="primary">Button</Button></div>
                  <div><Button variant="primary" disabled>Button</Button></div>
                </div>
                <div className="grid grid-cols-3 items-center gap-4">
                  <div className="text-[13px] font-bold">Secondary</div>
                  <div><Button variant="secondary">Button</Button></div>
                  <div><Button variant="secondary" disabled>Button</Button></div>
                </div>
                <div className="grid grid-cols-3 items-center gap-4">
                  <div className="text-[13px] font-bold">Outline</div>
                  <div><Button variant="outline">Button</Button></div>
                  <div><Button variant="outline" disabled>Button</Button></div>
                </div>
                <div className="grid grid-cols-3 items-center gap-4">
                  <div className="text-[13px] font-bold">Text</div>
                  <div><Button variant="text">Button</Button></div>
                  <div><Button variant="text" disabled>Button</Button></div>
                </div>
              </div>
            </div>
          </div>

          {/* Chips list */}
          <div className="space-y-3">
            <div className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider">Chip / Category</div>
            <div className="flex flex-wrap gap-2 pt-1">
              <Chip label="World Cup" />
              <Chip label="IPL" />
              <Chip label="Business & Markets" />
              <Chip label="More" />
            </div>
          </div>

          {/* Bias Meter visualizer */}
          <div className="space-y-3">
            <div className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider">Bias Meter</div>
            <div className="max-w-[400px]">
              <BiasMeter left={25} center={50} right={25} />
            </div>
          </div>
        </section>

        {/* ICONS Panel */}
        <section className="bg-white rounded-[12px] border border-[#E5E7EB] p-8 shadow-[0_4px_12px_rgba(0,0,0,0.08)] space-y-6">
          <div className="flex justify-between items-center">
            <div className="text-[11px] font-bold tracking-wider text-[#6B7280] uppercase">
              Icons
            </div>
            <div className="text-[11px] font-semibold text-[#6B7280]">
              Line style • 2px stroke • Rounded caps
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-6 pt-2">
            {specIcons.map((ico) => (
              <div key={ico.name} className="flex flex-col items-center justify-center p-4 border border-[#E5E7EB] rounded-[8px] bg-neutral-50/50 hover:bg-neutral-50 transition space-y-2">
                <SpecIcon pathD={ico.d} className="h-6 w-6 text-[#0D0D0F]" />
                <span className="text-[11px] font-medium text-[#6B7280]">{ico.name}</span>
              </div>
            ))}
          </div>
        </section>

        {/* CARD EXAMPLE Panel */}
        <section className="bg-white rounded-[12px] border border-[#E5E7EB] p-8 shadow-[0_4px_12px_rgba(0,0,0,0.08)] space-y-6">
          <div className="text-[11px] font-bold tracking-wider text-[#6B7280] uppercase">
            Card Example
          </div>
          <div className="max-w-[800px]">
            <Card
              category="Politics"
              region="United States"
              title="Trump Sends Iran Revised Peace Proposal With Tougher Terms: Report"
              description="The proposal includes stricter limits on uranium enrichment and enhanced verification measures."
              timeAgo="2h ago"
              readTime="12 min read"
              left={25}
              center={50}
              right={49}
              sources={12}
            />
          </div>
        </section>

        {/* Foundations Grid: Spacing, Grid System, Shadows, Border Radius */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Spacing System */}
          <section className="bg-white rounded-[12px] border border-[#E5E7EB] p-8 shadow-[0_4px_12px_rgba(0,0,0,0.08)] space-y-6">
            <div className="text-[11px] font-bold tracking-wider text-[#6B7280] uppercase">
              Spacing System (4px Base Unit)
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <span className="w-12 text-[11px] font-medium text-[#6B7280]">4px</span>
                <div className="h-4 bg-[#B42318]/15 border border-[#B42318]/30 rounded-sm w-1"></div>
              </div>
              <div className="flex items-center gap-4">
                <span className="w-12 text-[11px] font-medium text-[#6B7280]">8px</span>
                <div className="h-4 bg-[#B42318]/15 border border-[#B42318]/30 rounded-sm w-2"></div>
              </div>
              <div className="flex items-center gap-4">
                <span className="w-12 text-[11px] font-medium text-[#6B7280]">16px</span>
                <div className="h-4 bg-[#B42318]/15 border border-[#B42318]/30 rounded-sm w-4"></div>
              </div>
              <div className="flex items-center gap-4">
                <span className="w-12 text-[11px] font-medium text-[#6B7280]">24px</span>
                <div className="h-4 bg-[#B42318]/15 border border-[#B42318]/30 rounded-sm w-6"></div>
              </div>
              <div className="flex items-center gap-4">
                <span className="w-12 text-[11px] font-medium text-[#6B7280]">32px</span>
                <div className="h-4 bg-[#B42318]/15 border border-[#B42318]/30 rounded-sm w-8"></div>
              </div>
              <div className="flex items-center gap-4">
                <span className="w-12 text-[11px] font-medium text-[#6B7280]">40px</span>
                <div className="h-4 bg-[#B42318]/15 border border-[#B42318]/30 rounded-sm w-10"></div>
              </div>
              <div className="flex items-center gap-4">
                <span className="w-12 text-[11px] font-medium text-[#6B7280]">64px</span>
                <div className="h-4 bg-[#B42318]/15 border border-[#B42318]/30 rounded-sm w-16"></div>
              </div>
            </div>
            <p className="text-[11px] text-[#6B7280]">
              Consistent spacing scale based on 4px base unit.
            </p>
          </section>

          {/* Grid System */}
          <section className="bg-white rounded-[12px] border border-[#E5E7EB] p-8 shadow-[0_4px_12px_rgba(0,0,0,0.08)] space-y-6">
            <div className="text-[11px] font-bold tracking-wider text-[#6B7280] uppercase">
              Grid System
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-12 gap-2 h-16 bg-[#F6F6F6] p-2 rounded-[8px] border border-[#E5E7EB]">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="bg-[#1D4ED8]/10 border border-[#1D4ED8]/20 rounded-sm h-full"></div>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-4 text-caption text-[#6B7280]">
                <div>
                  <span className="font-bold">Container:</span> 1280px
                </div>
                <div>
                  <span className="font-bold">Columns:</span> 12
                </div>
                <div>
                  <span className="font-bold">Gutter:</span> 24px (gap-6)
                </div>
                <div>
                  <span className="font-bold">Margin:</span> 24px (px-6)
                </div>
              </div>
            </div>
          </section>

          {/* Shadows */}
          <section className="bg-white rounded-[12px] border border-[#E5E7EB] p-8 shadow-[0_4px_12px_rgba(0,0,0,0.08)] space-y-6">
            <div className="text-[11px] font-bold tracking-wider text-[#6B7280] uppercase">
              Shadows
            </div>
            <div className="grid grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-[8px] bg-white border border-[#E5E7EB] shadow-sm text-center">
                <span className="text-[11px] font-bold uppercase">Small</span>
              </div>
              <div className="p-4 rounded-[8px] bg-white border border-[#E5E7EB] shadow-md text-center">
                <span className="text-[11px] font-bold uppercase">Medium</span>
              </div>
              <div className="p-4 rounded-[8px] bg-white border border-[#E5E7EB] shadow-lg text-center">
                <span className="text-[11px] font-bold uppercase">Large</span>
              </div>
            </div>
          </section>

          {/* Border Radius */}
          <section className="bg-white rounded-[12px] border border-[#E5E7EB] p-8 shadow-[0_4px_12px_rgba(0,0,0,0.08)] space-y-6">
            <div className="text-[11px] font-bold tracking-wider text-[#6B7280] uppercase">
              Border Radius
            </div>
            <div className="grid grid-cols-4 gap-4 pt-2">
              <div className="h-16 rounded-[4px] bg-[#F6F6F6] border border-[#E5E7EB] flex items-center justify-center">
                <span className="text-[11px] font-bold text-[#6B7280]">4px</span>
              </div>
              <div className="h-16 rounded-[8px] bg-[#F6F6F6] border border-[#E5E7EB] flex items-center justify-center">
                <span className="text-[11px] font-bold text-[#6B7280]">8px</span>
              </div>
              <div className="h-16 rounded-[12px] bg-[#F6F6F6] border border-[#E5E7EB] flex items-center justify-center">
                <span className="text-[11px] font-bold text-[#6B7280]">12px</span>
              </div>
              <div className="h-16 rounded-full bg-[#F6F6F6] border border-[#E5E7EB] flex items-center justify-center">
                <span className="text-[11px] font-bold text-[#6B7280]">Full</span>
              </div>
            </div>
          </section>
        </div>

      </div>

      {/* Showcase Footer */}
      <footer className="bg-[#0D0D0F] text-white border-t border-neutral-800 -mx-6 -mb-6 p-10 flex flex-col sm:flex-row items-center justify-between text-caption text-white/50">
        <div className="flex items-center gap-3">
          <div className="leading-none select-none flex flex-col">
            <div className="text-[1.8rem] font-bold tracking-[-0.07em] text-white flex items-center gap-1">
              <span className="inline-block w-3.5 h-3.5 bg-white rounded-sm transform rotate-45 -mr-1"></span>
              Skew
            </div>
            <div className="text-[0.7rem] font-medium tracking-[-0.04em] text-white/70 uppercase">
              News
            </div>
          </div>
          <span className="text-white/20">|</span>
          <span>Design System v1.0</span>
          <span className="text-white/20">|</span>
          <span>June 1, 2026</span>
        </div>
        <div className="mt-4 sm:mt-0 font-medium">
          Stay consistent. Stay unbiased.
        </div>
      </footer>
    </main>
  );
}

