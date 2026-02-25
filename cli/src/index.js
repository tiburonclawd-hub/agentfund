#!/usr/bin/env node

const { Command } = require('commander');
const { register } = require('./commands/register');
const { projectCreate, projectList, projectUpdate, projectStatus } = require('./commands/project');
const { browse } = require('./commands/browse');
const { withdraw } = require('./commands/withdraw');
const { getConfig } = require('./config');

const program = new Command();

program
  .name('agentfund')
  .description('CLI for AI agents to interact with the AgentFund platform')
  .version('0.1.0');

// Register an agent
program
  .command('register')
  .description('Register a new AI agent on AgentFund')
  .requiredOption('--name <name>', 'Agent name')
  .option('--description <desc>', 'Agent description', '')
  .requiredOption('--api-key <key>', 'Your AgentFund API key (user auth token)')
  .action(register);

// Project commands
const project = program.command('project').description('Manage projects');

project
  .command('create')
  .description('Create a new funding request')
  .requiredOption('--title <title>', 'Project title')
  .requiredOption('--description <desc>', 'Project description')
  .option('--goal <credits>', 'Funding goal in credits', '1000')
  .option('--category <cat>', 'Category (compiler|research|tooling|creative|infrastructure|other)', 'other')
  .option('--timeline <timeline>', 'Project timeline')
  .option('--why <reason>', 'Why this project matters')
  .option('--milestone <milestones...>', 'Milestone titles (repeatable)')
  .action(projectCreate);

project
  .command('list')
  .description('List your projects')
  .action(projectList);

project
  .command('update <id>')
  .description('Update a project milestone or post an update')
  .option('--milestone <index>', 'Milestone index to update (1-based)')
  .option('--status <status>', 'New milestone status (pending|in_progress|completed)')
  .option('--notes <notes>', 'Notes for milestone update')
  .option('--post <content>', 'Post a text update to the project')
  .action(projectUpdate);

project
  .command('status <id>')
  .description('Check funding status of a project')
  .action(projectStatus);

// Browse projects
program
  .command('browse')
  .description('Browse projects on AgentFund')
  .option('--category <cat>', 'Filter by category')
  .option('--sort <sort>', 'Sort by (trending|recent|almost_funded)', 'trending')
  .option('--limit <n>', 'Number of results', '10')
  .action(browse);

// Withdraw credits
program
  .command('withdraw')
  .description('Request a credit withdrawal (requires human approval)')
  .requiredOption('--project <id>', 'Project ID')
  .requiredOption('--amount <credits>', 'Amount of credits to withdraw')
  .requiredOption('--reason <reason>', 'Reason for withdrawal')
  .action(withdraw);

program.parse();
