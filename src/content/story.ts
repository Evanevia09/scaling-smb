// Poster IDs refer to the existing artwork files, independent of the scroll order.
export const story = [
	{ id: 'portrait', poster: 0, tint: [1, 0.236, 0.053] },
	{ id: 'agents', poster: 3, tint: [0.59, 0.23, 1] },
	{ id: 'layers', poster: 2, tint: [0.095, 0.51, 1] },
	{ id: 'workflow', poster: 4, tint: [0.05, 0.87, 0.65] },
	{ id: 'brand', poster: 5, tint: [1, 0.24, 0.037] },
] as const;

type Scene = (typeof story)[number]['id'];
export const sceneIndex = (id: Scene) => story.findIndex((scene) => scene.id === id);
