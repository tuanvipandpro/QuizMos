// The Study export includes full case text in questions 48, 71 and 81.
export const caseStudies = {
  'fabrikam-sales': `Case study: Fabrikam Sales Transformation

## Overview

Fabrikam, Inc. is a global consumer-goods company undertaking a digital-transformation initiative to migrate all its infrastructure to the Microsoft cloud. As a key part of that migration, it will implement Microsoft Dynamics 365 Sales and move its B2B sales team away from its current proprietary on-premises technologies. Fabrikam will adopt an AI-first approach to its business solutions and implement AI solutions wherever possible to streamline operations.

## Existing environment

Its on-premises systems require sales executives to use corporate computers and physical keyboards to access business information during customer interactions. Mobile phones cannot be used because the systems require keyboard input. Consequently, sales executives spend considerable time using keyboards to search multiple separate systems and file servers instead of focusing on customers, which harms the customer experience.

Stakeholders are concerned that users might resist adopting AI. Without adoption, the cost savings will not be achieved, and funding for future AI initiatives depends on showing month-over-month growth in AI adoption. Because the sales team's agent will be Fabrikam's first, rapid adoption is a high priority.

## Migration plan

Fabrikam has prioritized AI-driven projects to improve efficiency, customer engagement, and responsible AI adoption. Its current on-premises application infrastructure must move to the cloud to enable these technologies.

Fabrikam plans to move from its on-premises infrastructure to a fully cloud-based topology, including user authentication, the security framework, and especially end-user service adoption. Data from the different systems will be consolidated into one common-data-model data source that uses a Microsoft Dataverse environment as the sales team's single source of truth (SSOT).

## Sales cycle

To improve the sales cycle, Fabrikam plans to:

- Use low-code development to build one AI agent with Dataverse as its core component.
- Ensure sales managers can view unanswered prospect correspondence and intervene when appropriate.
- Replace the proprietary software with Dynamics 365 Sales to track sales cycles and customer interactions.
- Have sales executives use Dynamics 365 Sales to record interactions for open opportunities and send follow-up communications to prospects.
- Have sales executives use hands-free headsets to ask an AI agent questions about internal policies or customer data.

## Infrastructure migration

Infrastructure migration requirements are:

- Azure must support all future infrastructure workloads.
- Microsoft-recommended cloud-migration methods must be followed.
- The ROI of every created AI agent must be calculated to confirm that it saves money.

## Sales cycle enablement

Sales-cycle-enablement requirements are:

- The final AI agent must follow Microsoft's recommendations for a conversational user experience.
- A designated checklist must be reviewed to verify that the AI agent follows Microsoft's deployment recommendations for a compliant solution.
- Detailed telemetry must be collected for the first AI agent to support troubleshooting and optimization during the initial adoption process.
- Unexpected AI-agent actions must escalate to a live representative. For example, after two unsuccessful attempts to answer a question, the agent must reroute a sales executive to a representative.
- Stakeholders require ROI for changing from the current process to the future process before sign-off.
- The sales team must use Dynamics 365 Sales to correspond with prospects more quickly and efficiently than it does now.
- Sales managers must report AI-agent adoption to key Fabrikam stakeholders every month.
- Sensitive information shared through the AI agent, including user IDs and names, must be tracked for future auditing.`,
  'contoso-ai-adoption': `Case study: Contoso AI Adoption

## Overview

Contoso, Ltd. is a high-tech manufacturing company that uses Microsoft Dynamics 365 Finance, Dynamics 365 Supply Chain Management, and Dynamics 365 Commerce for North American operations. It designs innovative products with many patents and proprietary technologies. The patents and engineering designs are closely protected secrets.

Contoso executives plan to integrate and adopt AI solutions to help scale the company for an anticipated period of rapid growth. The company has multiple legal entities and Azure subscriptions that will be used by the adopted AI solutions.

## AI Adoption

The following executives have specific responsibilities for the overall AI adoption:

- Chief Technology Officer (CTO): Select one prebuilt AI agent for Dynamics 365 Finance, Dynamics 365 Supply Chain Management, or Dynamics 365 Commerce, and one custom Microsoft Copilot Studio AI agent, to prioritize and deploy during the initial adoption phase.
- Chief Information Officer (CIO): Ensure appropriate security labels are assigned to data used by the AI agents.
- Chief Financial Officer (CFO): Analyze the return on investment (ROI) for the AI agents being deployed.
- Chief Information Security Officer (CISO): Discover and inventory AI resources for auditing.
- Chief Executive Officer (CEO): Ensure all solutions follow industry-standard responsible AI practices.

## Business requirements

Every AI initiative and agent will have a detailed business use case, a defined audience profile, and an estimated ROI that compares cost savings from the current process with estimated costs of the new AI solutions.

The research and development (R&D) department already has a custom Model Context Protocol (MCP) server containing comprehensive product specifications and compliance data.

## Prebuilt AI Agent

The CTO has not yet chosen a prebuilt agent for Dynamics 365 Supply Chain Management and wants to view available agent templates to determine which agent provides the greatest business value. Depending on the high-priority AI agents identified, their capabilities must be previewed during a discovery meeting with the relevant business-operation stakeholders.

## Custom AI Agent

Contoso has identified these requirements for a custom AI agent:

- It will use Dynamics 365 Supply Chain Management data to answer manufacturing-team questions as a low-code solution.
- It will be available from within Microsoft Teams.
- It must be designed to eventually connect to other agents selected according to their description.
- Its topics will be selected based on a description of the query’s purpose, rather than a trigger phrase, to make interactions more conversational.
- It must answer questions about product specifications by using existing technologies. The R&D department maintains the product specifications.
- It must be integrated with, and accessible from, Dynamics 365 Supply Chain Management.
- It must use Dynamics 365 Supply Chain Management business logic stored outside the application.

## Analysis, Reporting, and Troubleshooting

Contoso has the following analysis, reporting, and troubleshooting requirements:

- The CISO will audit all AI solutions monthly for compliance and security.
- The CFO will analyze all AI solutions quarterly to compare estimated ROI with actual measured efficiencies and adoption. The CFO will use the Copilot Studio agent usage estimator for this analysis.
- The CISO wants to determine how much sensitive data was accessed in a given AI agent run and who accessed it. Excessive sensitive-data access by one user might indicate a high security risk.
- The CTO wants to track user feedback on the quality of AI agent responses during interactions. Consistently poor feedback will initiate an escalated reengineering discussion.
- The CEO wants a quarterly assessment of every required metric for the executives’ specific responsibilities. The assessment tools must be Microsoft-recommended and verify reliability, interpretability, fairness, and compliance.
- The CFO wants to determine how many daily AI-agent interactions are abandoned compared with resolved conversations. Too many abandoned sessions might mean Copilot Studio credits are used inefficiently by end users.`,
  'fabrikam-stakeholder-signoff': `Case study: Fabrikam Sales Transformation

## Overview

HOTSPOT —

Fabrikam, Inc. is a global consumer-goods company undertaking a digital-transformation initiative to move all its infrastructure to the Microsoft cloud. A key part of this migration is implementing Microsoft Dynamics 365 Sales to replace the proprietary on-premises technologies currently used by its business-to-business (B2B) sales team. Fabrikam will take an AI-first approach to its business solutions and implement AI solutions where possible to streamline operations.

## Existing environment

Its on-premises systems require sales executives to use corporate computers and physical keyboards to access business information during customer interactions. Mobile phones cannot be used because those systems depend on keyboard input. Consequently, sales executives spend considerable time using keyboards to search disparate systems and file servers instead of focusing on customers, harming the customer experience.

Stakeholders are concerned that users may be reluctant to adopt AI. Without adoption, cost savings will not be realized, and funding for future AI initiatives depends on demonstrating month-over-month growth in AI adoption. Because the sales-team agent is Fabrikam’s first AI agent, rapid adoption is a high priority.

## Migration plan

Fabrikam has prioritized AI-driven projects to improve efficiency, customer engagement, and responsible AI adoption. Its application infrastructure is on-premises and must move to the cloud to enable these technologies. The company will migrate to a fully cloud-based topology, including user authentication, the security framework, and chiefly end-user service adoption. Data from the different systems will be consolidated into one common-data-model data source, using a Microsoft Dataverse environment as the sales team’s single source of truth (SSOT).

## Sales cycle

To improve the sales cycle, Fabrikam plans to:

- Use low-code development to build one AI agent with Dataverse as its core component.
- Ensure sales managers can access unanswered prospect correspondence and intervene when appropriate.
- Replace the proprietary software with Dynamics 365 Sales to track sales cycles and customer interactions.
- Have sales executives use Dynamics 365 Sales to record interactions for open opportunities and send follow-up communications to prospects.
- Have sales executives use hands-free headsets to interact with an AI agent when asking about internal policies or customer data.

## Infrastructure migration

Infrastructure-migration requirements include using Azure for all future infrastructure workloads, following Microsoft-recommended cloud-migration methodologies, and calculating the return on investment (ROI) for every created AI agent to confirm it saves money.

## Sales cycle enablement

Sales-cycle-enablement requirements include following Microsoft’s recommendations for a conversational user experience; reviewing a designated checklist for compliant AI-agent deployment recommendations; logging detailed telemetry for the first agent to support troubleshooting and optimization during initial adoption; escalating unexpected agent actions to a live representative, such as routing a sales executive to a representative after two unsuccessful answer attempts; obtaining stakeholder sign-off on the ROI of replacing the current process with the future process; enabling faster and more efficient prospect correspondence through Dynamics 365 Sales; having sales managers report AI-agent adoption monthly to key stakeholders; and tracking sensitive information, including user IDs and names, shared through the AI agent for future auditing.`,
};
