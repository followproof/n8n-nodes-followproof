import type { ICredentialType, INodeProperties } from 'n8n-workflow';

export class FollowproofOAuth2Api implements ICredentialType {
	name = 'followproofOAuth2Api';
	displayName = 'Followproof OAuth2 API';
	documentationUrl = 'https://github.com/followproof/n8n-nodes-followproof#authentication';
	icon = { light: 'file:followproof.svg', dark: 'file:followproof.svg' } as const;
	extends = ['oAuth2Api'];
	properties: INodeProperties[] = [
		{
			displayName: 'Use Dynamic Client Registration',
			name: 'useDynamicClientRegistration',
			type: 'hidden',
			default: true,
		},
		{
			displayName: 'Server URL',
			name: 'serverUrl',
			type: 'hidden',
			default: 'https://followproof.com/v1',
		},
		{
			displayName: 'Resource URL',
			name: 'resourceUrl',
			type: 'hidden',
			default: 'https://followproof.com/v1',
		},
	];
}
