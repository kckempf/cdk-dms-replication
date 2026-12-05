import { awscdk, javascript } from 'projen';

const project = new awscdk.AwsCdkConstructLibrary({
  author: 'Kevin Kempf',
  authorAddress: 'kckempf@gmail.com',
  cdkVersion: '2.259.0',
  defaultReleaseBranch: 'main',
  jsiiVersion: '~5.9.0',
  name: 'cdk-dms-replication',
  packageManager: javascript.NodePackageManager.NPM,
  projenrcTs: true,
  repositoryUrl: 'https://github.com/kckempf/cdk-dms-replication.git',
  homepage: 'https://github.com/kckempf/cdk-dms-replication#readme',
  npmTrustedPublishing: true,
  description:
    'L3 CDK Constructs for Amazon Database Migration Service (DMS) — pattern construct bundling replication instance, endpoints, and tasks with secure defaults.',
  keywords: [
    'cdk',
    'awscdk',
    'aws',
    'dms',
    'database',
    'migration',
    'constructs',
    'replication',
    'cdc',
    'aws-dms',
  ],

  publishToPypi: {
    distName: 'cdk-dms-replication',
    module: 'cdk_dms_replication',
  },

  publishToMaven: {
    mavenGroupId: 'io.github.kckempf',
    javaPackage: 'io.github.kckempf.cdkdmsreplication',
    mavenArtifactId: 'cdk-dms-replication',
  },

  publishToNuget: {
    dotNetNamespace: 'KcKempf.CdkDmsReplication',
    packageId: 'KcKempf.CdkDmsReplication',
    // OIDC trusted publishing instead of a long-lived API key. Secret
    // NUGET_USERNAME holds the nuget.org profile name (not email).
    trustedPublishing: true,
  },

  publishToGo: {
    moduleName: 'github.com/kckempf/cdk-dms-replication-go',
    gitUserName: 'kckempf',
    gitUserEmail: 'kckempf@gmail.com',
    // Push via a repo-scoped SSH deploy key instead of a personal access
    // token: deploy keys do not expire and grant write to only the Go
    // mirror repo. Secret GO_GITHUB_DEPLOY_KEY holds the private key.
    githubUseSsh: true,
  },

  // ts-jest needs isolatedModules:true once the root tsconfig uses
  // module:node16 (introduced when projen 0.100.x split the test
  // tsconfig out). Without it, ts-jest skips emit and tests fail.
  tsconfigDev: {
    compilerOptions: {
      isolatedModules: true,
    },
  },
});

project.gitignore.addPatterns('integ/cdk.out', '.claude', '.DS_Store');

project.addTask('integ', {
  description: 'Synthesize integration sample app and lint the CloudFormation templates',
  steps: [
    {
      exec: 'npx cdk synth --app "npx ts-node --project tsconfig.json integ/sample-app.ts" --output integ/cdk.out --quiet',
    },
    {
      // W3005: redundant DependsOn inside CDK's own AwsCustomResource
      // provider Lambda; not something this library controls.
      exec: 'cfn-lint --ignore-checks W3005 -- integ/cdk.out/*.template.json',
    },
  ],
});

// projen hardcodes pull_request_target for the PR title lint, which GitHub
// now blocks on public repos by default. The job only reads the PR title,
// so plain pull_request (read-only token, no secrets) is sufficient.
const prLintFile = project.github?.tryFindWorkflow('pull-request-lint')?.file;
prLintFile?.addDeletionOverride('on.pull_request_target');
prLintFile?.addOverride('on.pull_request', {
  types: ['labeled', 'opened', 'synchronize', 'reopened', 'ready_for_review', 'edited'],
});

project.synth();
