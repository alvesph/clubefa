export async function register() {
  if(process.env.NEXT_RUNTIME === 'nodejs' && process.env.OTEL_SDK_DISABLED === 'false') {
    const { startTelemetry } = await import('@clubefa/telemetry');
    startTelemetry();
  }
}
