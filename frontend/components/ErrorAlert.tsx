import { Alert, Button } from "@heroui/react";
import { ArrowRotateLeft } from "@gravity-ui/icons";

export function ErrorAlert({ title, error, onRetry }: { title: string; error: unknown; onRetry?: () => void }) {
  return (
    <Alert status="danger">
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Title>{title}</Alert.Title>
        <Alert.Description>{error instanceof Error ? error.message : "Erreur inattendue."}</Alert.Description>
      </Alert.Content>
      {onRetry && (
        <Button size="sm" variant="secondary" onPress={onRetry}>
          <ArrowRotateLeft className="size-4" /> Réessayer
        </Button>
      )}
    </Alert>
  );
}
