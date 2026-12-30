import type { ErrorRule } from './types.js';

export const kubernetesRules: readonly ErrorRule[] = [
  {
    id: 'k8s-crash-loop-back-off',
    tool: 'kubernetes',
    title: 'Container repeatedly crashes (CrashLoopBackOff)',
    pattern: /\bCrashLoopBackOff\b/i,
    cause: 'A container repeatedly exits or is killed, and Kubernetes delays subsequent restart attempts.',
    fix: [
      'Inspect recent and previous container output with `kubectl logs -n <namespace> <pod> -c <container> --previous`.',
      'Run `kubectl describe pod -n <namespace> <pod>` to check termination reasons, events, configuration and probe failures.',
      'Correct the underlying application, configuration, or probe problem before rolling out a replacement.',
    ],
    confidence: 0.97,
  },
  {
    id: 'k8s-image-pull-back-off',
    tool: 'kubernetes',
    title: 'Container image cannot be pulled (ImagePullBackOff)',
    pattern: /\bImagePullBackOff\b/i,
    cause: 'The kubelet failed to obtain the requested image and is backing off retry attempts.',
    fix: [
      'Inspect `kubectl describe pod -n <namespace> <pod>` for the specific image pull failure.',
      'Verify the registry, repository and image tag or digest; check registry connectivity and authentication.',
      'For private registries, confirm that the Pod uses an appropriate imagePullSecret in its namespace.',
    ],
    confidence: 0.97,
  },
  {
    id: 'k8s-oom-killed',
    tool: 'kubernetes',
    title: 'Container terminated due to memory pressure (OOMKilled)',
    pattern: /\bOOMKilled\b/i,
    cause: 'The container was killed when memory was exhausted, for example after exceeding its memory limit.',
    fix: [
      'Check `kubectl describe pod -n <namespace> <pod>` for the terminated container and inspect its configured memory request and limit.',
      'Compare memory usage with the limit using metrics (if available), and inspect the previous container logs.',
      'Reduce excessive memory usage or adjust the workload memory request and limit based on measurements and node capacity.',
    ],
    confidence: 0.97,
  },
];
