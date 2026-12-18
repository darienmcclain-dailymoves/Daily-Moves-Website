import { AppLayout } from "@/components/layout/AppLayout";
import { SEO } from "@/components/SEO";

export default function PrivacyPolicyPage() {
  return (
    <AppLayout>
      <SEO 
        title="Privacy Policy | Daily Moves"
        description="Privacy Policy for Daily Moves - Learn how we collect, use, and safeguard your information."
      />
      <div className="max-w-4xl mx-auto px-6 lg:px-8 py-12 lg:py-20">
        <h1 className="text-3xl lg:text-4xl font-bold mb-8">Privacy Policy for Daily Moves</h1>
        
        <p className="text-muted-foreground mb-8">Effective Date: December 28, 2024</p>
        
        <div className="prose prose-lg max-w-none text-foreground">
          <p className="mb-6">
            Daily Moves LLC ("we," "us," or "our") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, and safeguard your information when you visit our website www.dailymoves.co, interact with our services, or engage with our programs and communities.
          </p>

          <h2 className="text-xl font-bold mt-10 mb-4">1. Information We Collect</h2>
          
          <h3 className="text-lg font-semibold mt-6 mb-3">a. Personal Information</h3>
          <p className="mb-4">We may collect personal information when you:</p>
          <ul className="list-disc pl-6 mb-4 space-y-1">
            <li>Sign up for coaching or newsletters</li>
            <li>Purchase products</li>
            <li>Book a call or join our community</li>
          </ul>
          <p className="mb-4">This may include:</p>
          <ul className="list-disc pl-6 mb-4 space-y-1">
            <li>Name</li>
            <li>Email address</li>
            <li>Phone number</li>
            <li>Billing and shipping address</li>
            <li>Payment details (processed through third-party providers)</li>
          </ul>

          <h3 className="text-lg font-semibold mt-6 mb-3">b. Automatically Collected Information</h3>
          <p className="mb-4">When you use the website, we may automatically collect:</p>
          <ul className="list-disc pl-6 mb-4 space-y-1">
            <li>IP address</li>
            <li>Device type</li>
            <li>Browser information</li>
            <li>Pages visited</li>
            <li>Time spent on site</li>
            <li>Referral sources</li>
          </ul>

          <h3 className="text-lg font-semibold mt-6 mb-3">c. Cookies and Analytics</h3>
          <p className="mb-6">
            We use cookies and similar tracking technologies (e.g., Google Analytics) to improve website functionality, analyze user behavior, and personalize content.
          </p>

          <h2 className="text-xl font-bold mt-10 mb-4">2. How We Use Your Information</h2>
          <p className="mb-4">We may use your information to:</p>
          <ul className="list-disc pl-6 mb-6 space-y-1">
            <li>Provide and deliver coaching services, digital content, and merchandise</li>
            <li>Process transactions and send receipts</li>
            <li>Communicate updates, offers, and program details</li>
            <li>Improve the website, services, and user experience</li>
            <li>Respond to inquiries or customer service requests</li>
            <li>Comply with legal obligations</li>
          </ul>

          <h2 className="text-xl font-bold mt-10 mb-4">3. How We Share Your Information</h2>
          <p className="mb-4">We do not sell or rent your personal information. We may share your data with:</p>
          <ul className="list-disc pl-6 mb-4 space-y-1">
            <li>Payment processors (e.g., Stripe, PayPal)</li>
            <li>Email marketing platforms</li>
            <li>Scheduling tools (e.g., Calendly)</li>
            <li>Fulfillment and shipping providers</li>
            <li>Legal authorities if required by law</li>
          </ul>
          <p className="mb-6">
            All third-party services used by Daily Moves are required to uphold similar standards of privacy and security.
          </p>

          <h2 className="text-xl font-bold mt-10 mb-4">4. Your Rights and Choices</h2>
          <p className="mb-4">You may:</p>
          <ul className="list-disc pl-6 mb-4 space-y-1">
            <li>Opt out of marketing emails using the unsubscribe link</li>
            <li>Request access to or correction of your personal data</li>
            <li>Request deletion of your data where applicable</li>
          </ul>
          <p className="mb-6">
            To exercise these rights, contact us at{" "}
            <a href="mailto:contact@dailymoves.co" className="text-primary hover:underline">
              contact@dailymoves.co
            </a>.
          </p>

          <h2 className="text-xl font-bold mt-10 mb-4">5. Third-Party Services</h2>
          <p className="mb-6">
            Our site may include links or integrations with platforms like Instagram, YouTube, TikTok, Stripe, or Skool. We are not responsible for the privacy practices of those third-party platforms. Please refer to their privacy policies for more information.
          </p>

          <h2 className="text-xl font-bold mt-10 mb-4">6. Data Security</h2>
          <p className="mb-6">
            We implement reasonable technical and organizational safeguards to protect your data. However, no method of transmission over the internet or method of storage is completely secure. Use of our site is at your own risk.
          </p>

          <h2 className="text-xl font-bold mt-10 mb-4">7. Children's Privacy</h2>
          <p className="mb-6">
            Our services are not intended for individuals under 13. We do not knowingly collect information from children. If we learn we have collected such information, we will take steps to delete it.
          </p>

          <h2 className="text-xl font-bold mt-10 mb-4">8. Changes to This Policy</h2>
          <p className="mb-6">
            We may update this Privacy Policy from time to time. Updates will be posted on this page with the revised effective date. Continued use of our website and services indicates your acceptance of any changes.
          </p>

          <h2 className="text-xl font-bold mt-10 mb-4">9. Contact Information</h2>
          <p className="mb-2">If you have any questions or concerns about this Privacy Policy, please contact:</p>
          <div className="mt-4">
            <p className="font-semibold">Daily Moves LLC</p>
            <p>
              Email:{" "}
              <a href="mailto:contact@dailymoves.co" className="text-primary hover:underline">
                contact@dailymoves.co
              </a>
            </p>
            <p>
              Website:{" "}
              <a href="https://www.dailymoves.co" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">
                www.dailymoves.co
              </a>
            </p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
