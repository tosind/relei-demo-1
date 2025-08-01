import { Mail, Phone, MapPin, Globe, Linkedin, Twitter } from "lucide-react";
import type { CaseStudyData, ColorScheme } from "../types";

interface ContactUsProps {
  data: CaseStudyData;
  colorScheme: ColorScheme;
  template: string;
}

export function ContactUs({ data, colorScheme, template }: ContactUsProps) {
  const contactInfo = [
    { icon: Mail, label: "Email", value: "contact@techcorp.com", href: "mailto:contact@techcorp.com" },
    { icon: Phone, label: "Phone", value: "+1 (555) 123-4567", href: "tel:+15551234567" },
    { icon: MapPin, label: "Address", value: "123 Business Ave, San Francisco, CA", href: "#" },
    { icon: Globe, label: "Website", value: "www.techcorp.com", href: "https://techcorp.com" }
  ];

  const socialLinks = [
    { icon: Linkedin, label: "LinkedIn", href: "#" },
    { icon: Twitter, label: "Twitter", href: "#" }
  ];

  return (
    <div className="p-6">
      <h2 
        className="text-2xl font-bold mb-6"
        style={{ color: colorScheme.primary }}
      >
        Contact Information
      </h2>
      
      <div 
        className="p-6 rounded-lg border-l-4 mb-6"
        style={{ 
          backgroundColor: colorScheme.accent + '10',
          borderLeftColor: colorScheme.primary
        }}
      >
        <h3 
          className="text-xl font-semibold mb-4"
          style={{ color: colorScheme.text }}
        >
          Let's Continue the Conversation
        </h3>
        <p 
          className="text-sm leading-relaxed"
          style={{ color: colorScheme.textSecondary }}
        >
          We'd love to discuss how our strategic recommendations can be implemented 
          at your organization. Reach out to our team for detailed consultation and 
          customized solutions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {contactInfo.map((contact, index) => {
          const Icon = contact.icon;
          return (
            <div
              key={index}
              className="p-4 rounded-lg border transition-all duration-200 hover:shadow-md cursor-pointer"
              style={{ 
                backgroundColor: 'white',
                borderColor: colorScheme.accent + '40'
              }}
              onClick={() => contact.href !== "#" && window.open(contact.href, '_blank')}
            >
              <div className="flex items-center space-x-4">
                <div 
                  className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: colorScheme.secondary }}
                >
                  <Icon className="w-5 h-5 text-white" />
                </div>
                
                <div>
                  <p 
                    className="text-sm font-medium mb-1"
                    style={{ color: colorScheme.textSecondary }}
                  >
                    {contact.label}
                  </p>
                  <p 
                    className="font-semibold"
                    style={{ color: colorScheme.text }}
                  >
                    {contact.value}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div 
        className="p-4 rounded-lg text-center"
        style={{ backgroundColor: colorScheme.background }}
      >
        <h4 
          className="font-semibold mb-3"
          style={{ color: colorScheme.text }}
        >
          Follow Us
        </h4>
        <div className="flex justify-center space-x-4">
          {socialLinks.map((social, index) => {
            const Icon = social.icon;
            return (
              <div
                key={index}
                className="w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition-all duration-200 hover:scale-110"
                style={{ backgroundColor: colorScheme.primary }}
                onClick={() => window.open(social.href, '_blank')}
              >
                <Icon className="w-5 h-5 text-white" />
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 text-center">
        <p 
          className="text-xs"
          style={{ color: colorScheme.textSecondary }}
        >
          © 2024 {data.clientName}. This case study was prepared for strategic analysis purposes.
        </p>
      </div>
    </div>
  );
}