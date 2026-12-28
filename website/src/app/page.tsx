import React from "react";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { WorkflowPipeline } from "@/components/WorkflowPipeline";
import { ProblemsAndFeatures } from "@/components/ProblemsAndFeatures";
import { InvoiceDemoSection } from "@/components/InvoiceDemoSection";
import { ArchitectureDiagram } from "@/components/ArchitectureDiagram";
import { CommunityVsEnterprise } from "@/components/CommunityVsEnterprise";
import { EnterpriseSolutions } from "@/components/EnterpriseSolutions";
import { CustomSolutionSection } from "@/components/CustomSolutionSection";
import { DeploymentAndSecurity } from "@/components/DeploymentAndSecurity";
import { DocsAndFooter } from "@/components/DocsAndFooter";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <WorkflowPipeline />
        <ProblemsAndFeatures />
        <InvoiceDemoSection />
        <ArchitectureDiagram />
        <CommunityVsEnterprise />
        <EnterpriseSolutions />
        <CustomSolutionSection />
        <DeploymentAndSecurity />
        <DocsAndFooter />
      </main>
    </div>
  );
}
