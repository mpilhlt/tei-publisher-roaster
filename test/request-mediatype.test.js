const util = require('./util.js')
const chai = require('chai')
const expect = chai.expect

// Request Content-Type negotiation for structured syntax suffixes (RFC 6839).
//
// A service which implements the reconciliation API's version negotiation introduces
// application/reconciliation.v1+json as the media type identifying a protocol variant, so a client
// may well mirror it in the Content-Type of its own request. A route declaring application/json has
// to accept such a "+json" type (and parse and validate it exactly like application/json) instead
// of rejecting it as unsupported.

describe('Request Content-Type with a structured syntax suffix', function () {
    describe('for a route declaring application/json', function () {
        it('accepts an application/<name>+json type', async function () {
            const res = await util.axios.post(
                'api/login',
                {
                    usr: util.adminCredentials.username,
                    pwd: util.adminCredentials.password,
                },
                {
                    headers: { 'Content-Type': 'application/reconciliation.v1+json' },
                }
            )
            expect(res.status).to.equal(200)
            expect(res.data.message).to.match(/^Logged in as /)
        })

        it('accepts an application/<name>+json type carrying a charset parameter', async function () {
            const res = await util.axios.post(
                'api/login',
                {
                    usr: util.adminCredentials.username,
                    pwd: util.adminCredentials.password,
                },
                {
                    headers: { 'Content-Type': 'application/reconciliation.v1+json; charset=utf-8' },
                }
            )
            expect(res.status).to.equal(200)
            expect(res.data.message).to.match(/^Logged in as /)
        })

        it('still accepts plain application/json', async function () {
            const res = await util.axios.post(
                'api/login',
                {
                    usr: util.adminCredentials.username,
                    pwd: util.adminCredentials.password,
                },
                { headers: { 'Content-Type': 'application/json' } }
            )
            expect(res.status).to.equal(200)
            expect(res.data.message).to.match(/^Logged in as /)
        })
    })

    describe('for a route declaring application/xml', function () {
        const data = `
<login>
  <user>${util.adminCredentials.username}</user>
  <password>${util.adminCredentials.password}</password>
</login>
`

        it('accepts an application/<name>+xml type', async function () {
            const res = await util.axios.post('api/login-xml', data, {
                headers: { 'Content-Type': 'application/some-profile+xml' },
            })
            expect(res.status).to.equal(200)
        })

        it('still accepts plain application/xml', async function () {
            const res = await util.axios.post('api/login-xml', data, {
                headers: { 'Content-Type': 'application/xml' },
            })
            expect(res.status).to.equal(200)
        })
    })

    describe('without a compatible declared type', function () {
        it('rejects a +json type when the route only declares a form type', async function () {
            const err = await util.axios
                .post(
                    'api/required-properties',
                    { some: 'property' },
                    { headers: { 'Content-Type': 'application/some-profile+json' } }
                )
                .catch((e) => e)
            expect(err.response.status).to.equal(400)
            expect(err.response.data.code).to.equal('errors:BODY_CONTENT_TYPE')
        })

        it('rejects a media type without a structured syntax suffix', async function () {
            const err = await util.axios
                .post(
                    'api/login',
                    {
                        usr: util.adminCredentials.username,
                        pwd: util.adminCredentials.password,
                    },
                    { headers: { 'Content-Type': 'application/json-patch' } }
                )
                .catch((e) => e)
            expect(err.response.status).to.equal(400)
            expect(err.response.data.code).to.equal('errors:BODY_CONTENT_TYPE')
        })
    })
})
