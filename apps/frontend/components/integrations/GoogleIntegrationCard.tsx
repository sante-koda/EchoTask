"use client";

import { useCallback, useState } from "react";

import { PreferenceCard } from "@/components/settings/PreferenceCard";
import { Button } from "@/components/ui/button";
import { IntegrationStatus } from "@/components/integrations/IntegrationStatus";
import { disconnectGoogle, getGoogleConnectUrl } from "@/services/integration.service";

interface GoogleIntegrationCardProps {
  connected: boolean;
  onStatusChange: () => void;
}

export function GoogleIntegrationCard({ connected, onStatusChange }: GoogleIntegrationCardProps) {
  const [loading, setLoading] = useState(false);

  const handleConnect = useCallback(async () => {
    setLoading(true);
    try {
      const url = await getGoogleConnectUrl();
      window.location.href = url;
    } catch {
      setLoading(false);
    }
  }, []);

  const handleDisconnect = useCallback(async () => {
    setLoading(true);
    try {
      await disconnectGoogle();
      onStatusChange();
    } finally {
      setLoading(false);
    }
  }, [onStatusChange]);

  return (
    <PreferenceCard>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-2 text-lg font-bold text-text-primary">
            G
          </div>
          <div>
            <p className="font-medium text-text-primary">Google Account</p>
            <p className="text-sm text-text-secondary">Connect your Google account for Calendar and Meet integration.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <IntegrationStatus connected={connected} />
          <Button
            variant={connected ? "secondary" : "primary"}
            size="sm"
            onClick={connected ? handleDisconnect : handleConnect}
            disabled={loading}
          >
            {loading ? "Working..." : connected ? "Disconnect" : "Connect"}
          </Button>
        </div>
      </div>
    </PreferenceCard>
  );
}
