# Tests

Tests for the pure logic of the 3D pizza (quality tiers and the file loader).
They use only Node's built-in test runner, so there is nothing to install.

Run them from the project folder (Node 20 or newer). Plain `node --test` finds
every `*.test.js` file; `node --test tests/` fails on Node 24 (it treats the folder as a file):

    node --test

`helpers.js` loads a normal browser script into a fake page (`node:vm`), so the
site files do not need any changes or exports.
