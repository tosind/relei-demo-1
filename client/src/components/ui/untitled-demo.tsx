import React from 'react';
import { UntitledButton } from './untitled-button';

export function UntitledDemo() {
  return (
    <div className="p-8 space-y-8">
      <div>
        <h2 className="text-2xl font-bold mb-4">Untitled UI Buttons</h2>
        
        {/* Primary Buttons */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Primary Buttons</h3>
          <div className="flex gap-4 items-center">
            <UntitledButton color="primary" size="sm">Button sm</UntitledButton>
            <UntitledButton color="primary" size="md">Button md</UntitledButton>
            <UntitledButton color="primary" size="lg">Button lg</UntitledButton>
            <UntitledButton color="primary" size="xl">Button xl</UntitledButton>
          </div>
        </div>

        {/* Secondary Buttons */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Secondary Buttons</h3>
          <div className="flex gap-4 items-center">
            <UntitledButton color="secondary" size="sm">Button sm</UntitledButton>
            <UntitledButton color="secondary" size="md">Button md</UntitledButton>
            <UntitledButton color="secondary" size="lg">Button lg</UntitledButton>
            <UntitledButton color="secondary" size="xl">Button xl</UntitledButton>
          </div>
        </div>

        {/* Success Buttons */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Success Buttons</h3>
          <div className="flex gap-4 items-center">
            <UntitledButton color="success" size="sm">Button sm</UntitledButton>
            <UntitledButton color="success" size="md">Button md</UntitledButton>
            <UntitledButton color="success" size="lg">Button lg</UntitledButton>
            <UntitledButton color="success" size="xl">Button xl</UntitledButton>
          </div>
        </div>

        {/* Warning Buttons */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Warning Buttons</h3>
          <div className="flex gap-4 items-center">
            <UntitledButton color="warning" size="sm">Button sm</UntitledButton>
            <UntitledButton color="warning" size="md">Button md</UntitledButton>
            <UntitledButton color="warning" size="lg">Button lg</UntitledButton>
            <UntitledButton color="warning" size="xl">Button xl</UntitledButton>
          </div>
        </div>

        {/* Error Buttons */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Error Buttons</h3>
          <div className="flex gap-4 items-center">
            <UntitledButton color="error" size="sm">Button sm</UntitledButton>
            <UntitledButton color="error" size="md">Button md</UntitledButton>
            <UntitledButton color="error" size="lg">Button lg</UntitledButton>
            <UntitledButton color="error" size="xl">Button xl</UntitledButton>
          </div>
        </div>

        {/* Info Buttons */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Info Buttons</h3>
          <div className="flex gap-4 items-center">
            <UntitledButton color="info" size="sm">Button sm</UntitledButton>
            <UntitledButton color="info" size="md">Button md</UntitledButton>
            <UntitledButton color="info" size="lg">Button lg</UntitledButton>
            <UntitledButton color="info" size="xl">Button xl</UntitledButton>
          </div>
        </div>

        {/* Outline Variants */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Outline Variants</h3>
          <div className="flex gap-4 items-center">
            <UntitledButton color="primary" variant="outline" size="md">Outline</UntitledButton>
            <UntitledButton color="secondary" variant="outline" size="md">Outline</UntitledButton>
            <UntitledButton color="success" variant="outline" size="md">Outline</UntitledButton>
            <UntitledButton color="warning" variant="outline" size="md">Outline</UntitledButton>
            <UntitledButton color="error" variant="outline" size="md">Outline</UntitledButton>
            <UntitledButton color="info" variant="outline" size="md">Outline</UntitledButton>
          </div>
        </div>

        {/* Ghost Variants */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Ghost Variants</h3>
          <div className="flex gap-4 items-center">
            <UntitledButton color="primary" variant="ghost" size="md">Ghost</UntitledButton>
            <UntitledButton color="secondary" variant="ghost" size="md">Ghost</UntitledButton>
            <UntitledButton color="success" variant="ghost" size="md">Ghost</UntitledButton>
            <UntitledButton color="warning" variant="ghost" size="md">Ghost</UntitledButton>
            <UntitledButton color="error" variant="ghost" size="md">Ghost</UntitledButton>
            <UntitledButton color="info" variant="ghost" size="md">Ghost</UntitledButton>
          </div>
        </div>

        {/* Disabled States */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Disabled States</h3>
          <div className="flex gap-4 items-center">
            <UntitledButton color="primary" size="md" disabled>Disabled</UntitledButton>
            <UntitledButton color="secondary" variant="outline" size="md" disabled>Disabled</UntitledButton>
            <UntitledButton color="success" variant="ghost" size="md" disabled>Disabled</UntitledButton>
          </div>
        </div>
      </div>
    </div>
  );
} 