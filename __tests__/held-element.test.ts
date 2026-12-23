/**
 * A held element as the library hands it out, through the library's own check of what convertElement2Sticker is given
 * (TASK-0091). Only the native module is stood in for.
 */
jest.mock('../node_modules/sn-plugin-lib/src/module/NativePluginAPI', () => ({__esModule: true, default: {}}));

// Required by path, because the package names none of these for TypeScript.
const {transformElements} = require('../node_modules/sn-plugin-lib/src/model/Element');
const {ElementSchema, verifyParams} = require('../node_modules/sn-plugin-lib/src/sdk/utils/VerifyUtils');

it('lets a lassoed pen stroke through with its null fields, on layer 0', () => {
  // The fields the native side fills for every element, the unused ones null.
  const held: any = {
    uuid: 'held-3',
    type: 0,
    pageNum: 0,
    layerNum: 0,
    thickness: 300,
    numInPage: 3,
    maxX: 15819,
    maxY: 11864,
    userData: 'tf1|abc123|shape',
    recognizeResult: {predict_name: 'others'},
    link: null,
    title: null,
    textBox: null,
    geometry: null,
    fiveStar: null,
    picture: null,
    stroke: {penColor: 157, penType: 10, penWidth: null},
  };
  transformElements([held]);
  const check = () => verifyParams({elements: {type: 'array', required: true, items: ElementSchema}}, {elements: [held]}, {allowUnknown: false});
  expect(check).not.toThrow();
  expect(held.stroke).not.toHaveProperty('penWidth');
});
