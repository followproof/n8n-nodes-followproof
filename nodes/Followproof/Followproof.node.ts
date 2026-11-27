import type {
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeConnectionTypes } from 'n8n-workflow';
import { executeOperations, type Operation, type ResourceRoute } from './transport';
import operations from './operations.json';
import routes from './routes.json';

export class Followproof implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Followproof',
		name: 'followproof',
		icon: {
			light: 'file:followproof.svg',
			dark: 'file:followproof.svg',
		},
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["resource"] + ": " + $parameter["operation"]}}',
		description:
			'Influencer audit and vetting: check audience quality and engagement rate for Instagram, TikTok and YouTube creators',
		defaults: {
			name: 'Followproof',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [
			{
				name: 'followproofOAuth2Api',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Account',
						value: 'account',
					},
					{
						name: 'Creator',
						value: 'creator',
					},
					{
						name: 'List',
						value: 'list',
					},
				],
				default: 'creator',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Get',
						value: 'get_account',
						description: 'Read your Followproof plan and what is used and left',
						action: 'Get account in followproof',
					},
				],
				default: 'get_account',
				displayOptions: {
					show: {
						resource: ['account'],
					},
				},
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Check',
						value: 'check_creator',
						description:
							'Quick audience check: quality score, engagement rate, cadence and rate estimate. Uses one quick check.',
						action: 'Check a creator in followproof',
					},
					{
						name: 'Compare',
						value: 'compare_creators',
						description:
							'Compare 2 to 4 creators side by side: score, engagement, cadence and rates',
						action: 'Compare creators in followproof',
					},
					{
						name: 'Get Report',
						value: 'get_creator_report',
						description:
							'Full creator report with every signal, peers, sponsored posts and earnings. Counts as one report.',
						action: 'Get a creator report in followproof',
					},
					{
						name: 'Search',
						value: 'search_creators',
						description:
							'Find creators by niche, platform, follower range and country. Uses one search.',
						action: 'Search creators in followproof',
					},
				],
				default: 'check_creator',
				displayOptions: {
					show: {
						resource: ['creator'],
					},
				},
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Add Creator',
						value: 'add_to_list',
						description: 'Save a creator to a list with an optional note',
						action: 'Add a creator to a list in followproof',
					},
					{
						name: 'Create',
						value: 'create_list',
						description: 'Create a saved list, such as a campaign shortlist',
						action: 'Create a list in followproof',
					},
					{
						name: 'Get',
						value: 'get_list',
						description: 'Read the creators in a list with their latest scores',
						action: 'Get a list in followproof',
					},
					{
						name: 'Get Many',
						value: 'list_lists',
						description: 'Read your saved lists with item counts',
						action: 'Get many lists in followproof',
					},
					{
						name: 'Remove Creator',
						value: 'remove_from_list',
						description: 'Remove a creator from a list',
						action: 'Remove a creator from a list in followproof',
					},
				],
				default: 'list_lists',
				displayOptions: {
					show: {
						resource: ['list'],
					},
				},
			},
			{
				displayName: 'Platform',
				name: 'check_creator__platform',
				type: 'options',
				options: [
					{
						name: 'Instagram',
						value: 'instagram',
					},
					{
						name: 'TikTok',
						value: 'tiktok',
					},
					{
						name: 'YouTube',
						value: 'youtube',
					},
				],
				default: 'instagram',
				required: true,
				description: 'Where the creator posts',
				displayOptions: {
					show: {
						operation: ['check_creator'],
						resource: ['creator'],
					},
				},
			},
			{
				displayName: 'Handle',
				name: 'check_creator__handle',
				type: 'string',
				default: '',
				required: true,
				placeholder: '@natgeo',
				description: 'Username or profile URL, e.g. @nasa or https://www.tiktok.com/@nasa',
				displayOptions: {
					show: {
						operation: ['check_creator'],
						resource: ['creator'],
					},
				},
			},
			{
				displayName: 'Creators (JSON)',
				name: 'compare_creators__creators',
				type: 'json',
				default:
					'[\n  { "platform": "instagram", "handle": "natgeo" },\n  { "platform": "youtube", "handle": "veritasium" }\n]',
				required: true,
				description:
					'2 to 4 creators, each with a platform (instagram, tiktok or youtube) and a handle',
				displayOptions: {
					show: {
						operation: ['compare_creators'],
						resource: ['creator'],
					},
				},
			},
			{
				displayName: 'Platform',
				name: 'get_creator_report__platform',
				type: 'options',
				options: [
					{
						name: 'Instagram',
						value: 'instagram',
					},
					{
						name: 'TikTok',
						value: 'tiktok',
					},
					{
						name: 'YouTube',
						value: 'youtube',
					},
				],
				default: 'instagram',
				required: true,
				description: 'Where the creator posts',
				displayOptions: {
					show: {
						operation: ['get_creator_report'],
						resource: ['creator'],
					},
				},
			},
			{
				displayName: 'Handle',
				name: 'get_creator_report__handle',
				type: 'string',
				default: '',
				required: true,
				placeholder: '@natgeo',
				description: 'Username or profile URL, e.g. @nasa or https://www.tiktok.com/@nasa',
				displayOptions: {
					show: {
						operation: ['get_creator_report'],
						resource: ['creator'],
					},
				},
			},
			{
				displayName: 'Options',
				name: 'options_get_creator_report',
				type: 'collection',
				placeholder: 'Add option',
				default: {},
				displayOptions: {
					show: {
						operation: ['get_creator_report'],
						resource: ['creator'],
					},
				},
				options: [
					{
						displayName: 'Refresh',
						name: 'refresh',
						type: 'boolean',
						default: false,
						description:
							'Whether to fetch fresh data when the cached copy is over a day old (paid plans)',
					},
				],
			},
			{
				displayName: 'Niche or Keyword',
				name: 'search_creators__q',
				type: 'string',
				default: '',
				required: true,
				placeholder: 'home espresso',
				description: 'What the creators post about',
				displayOptions: {
					show: {
						operation: ['search_creators'],
						resource: ['creator'],
					},
				},
			},
			{
				displayName: 'Options',
				name: 'options_search_creators',
				type: 'collection',
				placeholder: 'Add option',
				default: {},
				displayOptions: {
					show: {
						operation: ['search_creators'],
						resource: ['creator'],
					},
				},
				options: [
					{
						displayName: 'Country',
						name: 'country',
						type: 'string',
						default: '',
						placeholder: 'US',
						description: 'Two-letter country code, best effort from the profile',
					},
					{
						displayName: 'Maximum Followers',
						name: 'max',
						type: 'number',
						default: 1000000,
						typeOptions: {
							minValue: 0,
							numberPrecision: 0,
						},
						description: 'Only creators with at most this many followers',
					},
					{
						displayName: 'Minimum Followers',
						name: 'min',
						type: 'number',
						default: 10000,
						typeOptions: {
							minValue: 0,
							numberPrecision: 0,
						},
						description: 'Only creators with at least this many followers',
					},
					{
						displayName: 'Platform Names or IDs',
						name: 'platforms',
						type: 'multiOptions',
						options: [
							{
								name: 'Instagram',
								value: 'instagram',
							},
							{
								name: 'TikTok',
								value: 'tiktok',
							},
							{
								name: 'YouTube',
								value: 'youtube',
							},
						],
						default: [],
						description: 'Platforms to search. Default: all three.',
					},
				],
			},
			{
				displayName: 'List ID',
				name: 'add_to_list__listId',
				type: 'string',
				default: '',
				required: true,
				description: 'The list ID from Get Many or Create',
				displayOptions: {
					show: {
						operation: ['add_to_list'],
						resource: ['list'],
					},
				},
			},
			{
				displayName: 'Platform',
				name: 'add_to_list__platform',
				type: 'options',
				options: [
					{
						name: 'Instagram',
						value: 'instagram',
					},
					{
						name: 'TikTok',
						value: 'tiktok',
					},
					{
						name: 'YouTube',
						value: 'youtube',
					},
				],
				default: 'instagram',
				required: true,
				description: 'Where the creator posts',
				displayOptions: {
					show: {
						operation: ['add_to_list'],
						resource: ['list'],
					},
				},
			},
			{
				displayName: 'Handle',
				name: 'add_to_list__handle',
				type: 'string',
				default: '',
				required: true,
				placeholder: '@natgeo',
				description: 'Username or profile URL, e.g. @nasa or https://www.tiktok.com/@nasa',
				displayOptions: {
					show: {
						operation: ['add_to_list'],
						resource: ['list'],
					},
				},
			},
			{
				displayName: 'Options',
				name: 'options_add_to_list',
				type: 'collection',
				placeholder: 'Add option',
				default: {},
				displayOptions: {
					show: {
						operation: ['add_to_list'],
						resource: ['list'],
					},
				},
				options: [
					{
						displayName: 'Note',
						name: 'note',
						type: 'string',
						default: '',
						description: 'A note for this creator, up to 300 characters',
					},
				],
			},
			{
				displayName: 'Name',
				name: 'create_list__name',
				type: 'string',
				default: '',
				required: true,
				placeholder: 'Spring campaign shortlist',
				description: 'The list name',
				displayOptions: {
					show: {
						operation: ['create_list'],
						resource: ['list'],
					},
				},
			},
			{
				displayName: 'List ID',
				name: 'get_list__listId',
				type: 'string',
				default: '',
				required: true,
				description: 'The list ID from Get Many or Create',
				displayOptions: {
					show: {
						operation: ['get_list'],
						resource: ['list'],
					},
				},
			},
			{
				displayName: 'List ID',
				name: 'remove_from_list__listId',
				type: 'string',
				default: '',
				required: true,
				description: 'The list ID from Get Many or Create',
				displayOptions: {
					show: {
						operation: ['remove_from_list'],
						resource: ['list'],
					},
				},
			},
			{
				displayName: 'Platform',
				name: 'remove_from_list__platform',
				type: 'options',
				options: [
					{
						name: 'Instagram',
						value: 'instagram',
					},
					{
						name: 'TikTok',
						value: 'tiktok',
					},
					{
						name: 'YouTube',
						value: 'youtube',
					},
				],
				default: 'instagram',
				required: true,
				description: 'Where the creator posts',
				displayOptions: {
					show: {
						operation: ['remove_from_list'],
						resource: ['list'],
					},
				},
			},
			{
				displayName: 'Handle',
				name: 'remove_from_list__handle',
				type: 'string',
				default: '',
				required: true,
				placeholder: '@natgeo',
				description: 'Username or profile URL, e.g. @nasa or https://www.tiktok.com/@nasa',
				displayOptions: {
					show: {
						operation: ['remove_from_list'],
						resource: ['list'],
					},
				},
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		return executeOperations(
			this,
			'https://followproof.com',
			'followproofOAuth2Api',
			operations as unknown as Operation[],
			routes as Record<string, ResourceRoute>,
		);
	}
}
