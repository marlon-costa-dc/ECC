---
name: docker-patterns
description: Docker and Docker Compose patterns for local development, hardened CLI installer harnesses, container security, networking, volumes, and multi-service orchestration. Use when creating or reviewing Dockerfiles and Compose services, testing installers across Linux distributions, or planning accurate native macOS and Windows validation.
origin: ECC
---

# Docker Patterns

## Core rules

1. Pin image versions and immutable digests.
2. Run as a non-root user.
3. Separate build and production stages.
4. Inject secrets at runtime; keep them out of image layers.
5. Exclude credentials and host dependencies with `.dockerignore`.
6. Use named volumes for persistence and bind mounts only when required.

## Required references

For Dockerfiles, Compose stacks, networking, storage, and debugging, read the
[development reference](references/docker-patterns-reference.md). It preserves
the quick Dockerfile example and detailed configurations.

For installer work, read all three references before running a container:

- [Isolation and platform contract](references/installer-isolation.md):
  protect source files and credentials; keep Linux container and native
  macOS/Windows validation distinct.
- [Build and verification workflow](references/installer-workflow.md):
  use the existing ECC harness and locally packed public executable.
- [Session lifecycle](references/installer-session.md):
  start, reconnect to, inspect, and remove only the selected container.

Preserve the declared dry-run default. Describe any unverified platform or
provider behavior explicitly.
