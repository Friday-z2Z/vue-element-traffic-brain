/*! For license information please see verto-min.js.LICENSE.txt */
(() => {
    var e = {
        666: e => {
            var t = (function(e) {
                'use strict'
                var t; var n = Object.prototype
                var o = n.hasOwnProperty
                var r = Object.defineProperty || function(e, t, n) {
                    e[t] = n.value
                }
                var a = typeof Symbol === 'function' ? Symbol : {}
                var i = a.iterator || '@@iterator'
                var s = a.asyncIterator || '@@asyncIterator'
                var c = a.toStringTag || '@@toStringTag'
                function l(e, t, n) {
                    return Object.defineProperty(e, t, {
                        value: n,
                        enumerable: !0,
                        configurable: !0,
                        writable: !0
                    }), e[t]
                }
                try {
                    l({}, '')
                } catch (e) {
                    l = function(e, t, n) {
                        return e[t] = n
                    }
                }

                function u(e, t, n, o) {
                    var a = t && t.prototype instanceof g ? t : g
                    var i = Object.create(a.prototype)
                    var s = new I(o || [])
                    return r(i, '_invoke', {
                        value: _(e, n, s)
                    }), i
                }

                function d(e, t, n) {
                    try {
                        return {
                            type: 'normal',
                            arg: e.call(t, n)
                        }
                    } catch (e) {
                        return {
                            type: 'throw',
                            arg: e
                        }
                    }
                }
                e.wrap = u
                var p = 'suspendedStart'
                var h = 'suspendedYield'
                var f = 'executing'
                var m = 'completed'
                var v = {}
                function g() {}
                function y() {}
                function b() {}
                var k = {}
                l(k, i, function() {
                    return this
                })
                var S = Object.getPrototypeOf
                var C = S && S(S(E([])))
                C && C !== n && o.call(C, i) && (k = C)
                var w = b.prototype = g.prototype = Object.create(k)
                function P(e) {
                    ['next', 'throw', 'return'].forEach(function(t) {
                        l(e, t, function(e) {
                            return this._invoke(t, e)
                        })
                    })
                }
                function T(e, t) {
                    function n(r, a, i, s) {
                        var c = d(e[r], e, a)
                        if (c.type !== 'throw') {
                            var l = c.arg
                            var u = l.value
                            return u && typeof u === 'object' && o.call(u, '__await') ? t.resolve(u.__await).then(function(e) {
                                n('next', e, i, s)
                            }, function(e) {
                                n('throw', e, i, s)
                            }) : t.resolve(u).then(function(e) {
                                l.value = e, i(l)
                            }, function(e) {
                                return n('throw', e, i, s)
                            })
                        }
                        s(c.arg)
                    }
                    var a
                    r(this, '_invoke', {
                        value: function(e, o) {
                            function r() {
                                return new t(function(t, r) {
                                    n(e, o, t, r)
                                })
                            }
                            return a = a ? a.then(r, r) : r()
                        }
                    })
                }

                function _(e, t, n) {
                    var o = p
                    return function(r, a) {
                        if (o === f) throw new Error('Generator is already running')
                        if (o === m) {
                            if (r === 'throw') throw a
                            return M()
                        }
                        for (n.method = r, n.arg = a; ;) {
                            var i = n.delegate
                            if (i) {
                                var s = D(i, n)
                                if (s) {
                                    if (s === v) continue
                                    return s
                                }
                            }
                            if (n.method === 'next') n.sent = n._sent = n.arg
                            else if (n.method === 'throw') {
                                if (o === p) throw o = m, n.arg
                                n.dispatchException(n.arg)
                            } else n.method === 'return' && n.abrupt('return', n.arg)
                            o = f
                            var c = d(e, t, n)
                            if (c.type === 'normal') {
                                if (o = n.done ? m : h, c.arg === v) continue
                                return {
                                    value: c.arg,
                                    done: n.done
                                }
                            }
                            c.type === 'throw' && (o = m, n.method = 'throw', n.arg = c.arg)
                        }
                    }
                }

                function D(e, n) {
                    var o = n.method
                    var r = e.iterator[o]
                    if (r === t) return n.delegate = null, o === 'throw' && e.iterator.return && (n.method = 'return', n.arg = t, D(e, n), n.method === 'throw') || o !== 'return' && (n.method = 'throw', n.arg = new TypeError("The iterator does not provide a '" + o + "' method")), v
                    var a = d(r, e.iterator, n.arg)
                    if (a.type === 'throw') return n.method = 'throw', n.arg = a.arg, n.delegate = null, v
                    var i = a.arg
                    return i ? i.done ? (n[e.resultName] = i.value, n.next = e.nextLoc, n.method !== 'return' && (n.method = 'next', n.arg = t), n.delegate = null, v) : i : (n.method = 'throw', n.arg = new TypeError('iterator result is not an object'), n.delegate = null, v)
                }

                function R(e) {
                    var t = {
                        tryLoc: e[0]
                    }
                    1 in e && (t.catchLoc = e[1]), 2 in e && (t.finallyLoc = e[2], t.afterLoc = e[3]), this.tryEntries.push(t)
                }
                function x(e) {
                    var t = e.completion || {}
                    t.type = 'normal', delete t.arg, e.completion = t
                }

                function I(e) {
                    this.tryEntries = [{
                        tryLoc: 'root'
                    }], e.forEach(R, this), this.reset(!0)
                }
                function E(e) {
                    if (e) {
                        var n = e[i]
                        if (n) return n.call(e)
                        if (typeof e.next === 'function') return e
                        if (!isNaN(e.length)) {
                            var r = -1
                            var a = function n() {
                                for (; ++r < e.length;) { if (o.call(e, r)) return n.value = e[r], n.done = !1, n }
                                return n.value = t, n.done = !0, n
                            }
                            return a.next = a
                        }
                    }
                    return {
                        next: M
                    }
                }

                function M() {
                    return {
                        value: t,
                        done: !0
                    }
                }
                return y.prototype = b, r(w, 'constructor', {
                    value: b,
                    configurable: !0
                }), r(b, 'constructor', {
                    value: y,
                    configurable: !0
                }), y.displayName = l(b, c, 'GeneratorFunction'), e.isGeneratorFunction = function(e) {
                    var t = typeof e === 'function' && e.constructor
                    return !!t && (t === y || (t.displayName || t.name) === 'GeneratorFunction')
                }, e.mark = function(e) {
                    return Object.setPrototypeOf ? Object.setPrototypeOf(e, b) : (e.__proto__ = b, l(e, c, 'GeneratorFunction')), e.prototype = Object.create(w), e
                }, e.awrap = function(e) {
                    return {
                        __await: e
                    }
                }, P(T.prototype), l(T.prototype, s, function() {
                    return this
                }), e.AsyncIterator = T, e.async = function(t, n, o, r, a) {
                    void 0 === a && (a = Promise)
                    var i = new T(u(t, n, o, r), a)
                    return e.isGeneratorFunction(n) ? i : i.next().then(function(e) {
                        return e.done ? e.value : i.next()
                    })
                }, P(w), l(w, c, 'Generator'), l(w, i, function() {
                    return this
                }), l(w, 'toString', function() {
                    return '[object Generator]'
                }), e.keys = function(e) {
                    var t = Object(e)
                    var n = []
                    for (var o in t) n.push(o)
                    return n.reverse(),
                    function e() {
                        for (; n.length;) {
                            var o = n.pop()
                            if (o in t) return e.value = o, e.done = !1, e
                        }
                        return e.done = !0, e
                    }
                }, e.values = E, I.prototype = {
                    constructor: I,
                    reset: function(e) {
                        if (this.prev = 0, this.next = 0, this.sent = this._sent = t, this.done = !1, this.delegate = null, this.method = 'next', this.arg = t, this.tryEntries.forEach(x), !e) { for (var n in this) n.charAt(0) === 't' && o.call(this, n) && !isNaN(+n.slice(1)) && (this[n] = t) }
                    },
                    stop: function() {
                        this.done = !0
                        var e = this.tryEntries[0].completion
                        if (e.type === 'throw') throw e.arg
                        return this.rval
                    },
                    dispatchException: function(e) {
                        if (this.done) throw e
                        var n = this

                        function r(o, r) {
                            return s.type = 'throw', s.arg = e, n.next = o, r && (n.method = 'next', n.arg = t), !!r
                        }
                        for (var a = this.tryEntries.length - 1; a >= 0; --a) {
                            var i = this.tryEntries[a]
                            var s = i.completion
                            if (i.tryLoc === 'root') return r('end')
                            if (i.tryLoc <= this.prev) {
                                var c = o.call(i, 'catchLoc')
                                var l = o.call(i, 'finallyLoc')
                                if (c && l) {
                                    if (this.prev < i.catchLoc) return r(i.catchLoc, !0)
                                    if (this.prev < i.finallyLoc) return r(i.finallyLoc)
                                } else if (c) {
                                    if (this.prev < i.catchLoc) return r(i.catchLoc, !0)
                                } else {
                                    if (!l) throw new Error('try statement without catch or finally')
                                    if (this.prev < i.finallyLoc) return r(i.finallyLoc)
                                }
                            }
                        }
                    },
                    abrupt: function(e, t) {
                        for (var n = this.tryEntries.length - 1; n >= 0; --n) {
                            var r = this.tryEntries[n]
                            if (r.tryLoc <= this.prev && o.call(r, 'finallyLoc') && this.prev < r.finallyLoc) {
                                var a = r
                                break
                            }
                        }
                        a && (e === 'break' || e === 'continue') && a.tryLoc <= t && t <= a.finallyLoc && (a = null)
                        var i = a ? a.completion : {}
                        return i.type = e, i.arg = t, a ? (this.method = 'next', this.next = a.finallyLoc, v) : this.complete(i)
                    },
                    complete: function(e, t) {
                        if (e.type === 'throw') throw e.arg
                        return e.type === 'break' || e.type === 'continue' ? this.next = e.arg : e.type === 'return' ? (this.rval = this.arg = e.arg, this.method = 'return', this.next = 'end') : e.type === 'normal' && t && (this.next = t), v
                    },
                    finish: function(e) {
                        for (var t = this.tryEntries.length - 1; t >= 0; --t) {
                            var n = this.tryEntries[t]
                            if (n.finallyLoc === e) return this.complete(n.completion, n.afterLoc), x(n), v
                        }
                    },
                    catch: function(e) {
                        for (var t = this.tryEntries.length - 1; t >= 0; --t) {
                            var n = this.tryEntries[t]
                            if (n.tryLoc === e) {
                                var o = n.completion
                                if (o.type === 'throw') {
                                    var r = o.arg
                                    x(n)
                                }
                                return r
                            }
                        }
                        throw new Error('illegal catch attempt')
                    },
                    delegateYield: function(e, n, o) {
                        return this.delegate = {
                            iterator: E(e),
                            resultName: n,
                            nextLoc: o
                        }, this.method === 'next' && (this.arg = t), v
                    }
                }, e
            }(e.exports))
            try {
                regeneratorRuntime = t
            } catch (e) {
                typeof globalThis === 'object' ? globalThis.regeneratorRuntime = t : Function('r', 'regeneratorRuntime = r')(t)
            }
        },
        539: e => {
            'use strict'
            const t = {
                generateIdentifier: function() {
                    return Math.random().toString(36).substring(2, 12)
                }
            }
            t.localCName = t.generateIdentifier(), t.splitLines = function(e) {
                return e.trim().split('\n').map(e => e.trim())
            }, t.splitSections = function(e) {
                return e.split('\nm=').map((e, t) => (t > 0 ? 'm=' + e : e).trim() + '\r\n')
            }, t.getDescription = function(e) {
                const n = t.splitSections(e)
                return n && n[0]
            }, t.getMediaSections = function(e) {
                const n = t.splitSections(e)
                return n.shift(), n
            }, t.matchPrefix = function(e, n) {
                return t.splitLines(e).filter(e => e.indexOf(n) === 0)
            }, t.parseCandidate = function(e) {
                let t
                t = e.indexOf('a=candidate:') === 0 ? e.substring(12).split(' ') : e.substring(10).split(' ')
                const n = {
                    foundation: t[0],
                    component: {
                        1: 'rtp',
                        2: 'rtcp'
                    }[t[1]] || t[1],
                    protocol: t[2].toLowerCase(),
                    priority: parseInt(t[3], 10),
                    ip: t[4],
                    address: t[4],
                    port: parseInt(t[5], 10),
                    type: t[7]
                }
                for (let e = 8; e < t.length; e += 2) {
                    switch (t[e]) {
                        case 'raddr':
                            n.relatedAddress = t[e + 1]
                            break
                        case 'rport':
                            n.relatedPort = parseInt(t[e + 1], 10)
                            break
                        case 'tcptype':
                            n.tcpType = t[e + 1]
                            break
                        case 'ufrag':
                            n.ufrag = t[e + 1], n.usernameFragment = t[e + 1]
                            break
                        default:
                            void 0 === n[t[e]] && (n[t[e]] = t[e + 1])
                    }
                }
                return n
            }, t.writeCandidate = function(e) {
                const t = []
                t.push(e.foundation)
                const n = e.component
                n === 'rtp' ? t.push(1) : n === 'rtcp' ? t.push(2) : t.push(n), t.push(e.protocol.toUpperCase()), t.push(e.priority), t.push(e.address || e.ip), t.push(e.port)
                const o = e.type
                return t.push('typ'), t.push(o), o !== 'host' && e.relatedAddress && e.relatedPort && (t.push('raddr'), t.push(e.relatedAddress), t.push('rport'), t.push(e.relatedPort)), e.tcpType && e.protocol.toLowerCase() === 'tcp' && (t.push('tcptype'), t.push(e.tcpType)), (e.usernameFragment || e.ufrag) && (t.push('ufrag'), t.push(e.usernameFragment || e.ufrag)), 'candidate:' + t.join(' ')
            }, t.parseIceOptions = function(e) {
                return e.substring(14).split(' ')
            }, t.parseRtpMap = function(e) {
                let t = e.substring(9).split(' ')
                const n = {
                    payloadType: parseInt(t.shift(), 10)
                }
                return t = t[0].split('/'), n.name = t[0], n.clockRate = parseInt(t[1], 10), n.channels = t.length === 3 ? parseInt(t[2], 10) : 1, n.numChannels = n.channels, n
            }, t.writeRtpMap = function(e) {
                let t = e.payloadType
                void 0 !== e.preferredPayloadType && (t = e.preferredPayloadType)
                const n = e.channels || e.numChannels || 1
                return 'a=rtpmap:' + t + ' ' + e.name + '/' + e.clockRate + (n !== 1 ? '/' + n : '') + '\r\n'
            }, t.parseExtmap = function(e) {
                const t = e.substring(9).split(' ')
                return {
                    id: parseInt(t[0], 10),
                    direction: t[0].indexOf('/') > 0 ? t[0].split('/')[1] : 'sendrecv',
                    uri: t[1],
                    attributes: t.slice(2).join(' ')
                }
            }, t.writeExtmap = function(e) {
                return 'a=extmap:' + (e.id || e.preferredId) + (e.direction && e.direction !== 'sendrecv' ? '/' + e.direction : '') + ' ' + e.uri + (e.attributes ? ' ' + e.attributes : '') + '\r\n'
            }, t.parseFmtp = function(e) {
                const t = {}
                let n
                const o = e.substring(e.indexOf(' ') + 1).split(';')
                for (let e = 0; e < o.length; e++) n = o[e].trim().split('='), t[n[0].trim()] = n[1]
                return t
            }, t.writeFmtp = function(e) {
                let t = ''
                let n = e.payloadType
                if (void 0 !== e.preferredPayloadType && (n = e.preferredPayloadType), e.parameters && Object.keys(e.parameters).length) {
                    const o = []
                    Object.keys(e.parameters).forEach(t => {
                        void 0 !== e.parameters[t] ? o.push(t + '=' + e.parameters[t]) : o.push(t)
                    }), t += 'a=fmtp:' + n + ' ' + o.join(';') + '\r\n'
                }
                return t
            }, t.parseRtcpFb = function(e) {
                const t = e.substring(e.indexOf(' ') + 1).split(' ')
                return {
                    type: t.shift(),
                    parameter: t.join(' ')
                }
            }, t.writeRtcpFb = function(e) {
                let t = ''
                let n = e.payloadType
                return void 0 !== e.preferredPayloadType && (n = e.preferredPayloadType), e.rtcpFeedback && e.rtcpFeedback.length && e.rtcpFeedback.forEach(e => {
                    t += 'a=rtcp-fb:' + n + ' ' + e.type + (e.parameter && e.parameter.length ? ' ' + e.parameter : '') + '\r\n'
                }), t
            }, t.parseSsrcMedia = function(e) {
                const t = e.indexOf(' ')
                const n = {
                    ssrc: parseInt(e.substring(7, t), 10)
                }
                const o = e.indexOf(':', t)
                return o > -1 ? (n.attribute = e.substring(t + 1, o), n.value = e.substring(o + 1)) : n.attribute = e.substring(t + 1), n
            }, t.parseSsrcGroup = function(e) {
                const t = e.substring(13).split(' ')
                return {
                    semantics: t.shift(),
                    ssrcs: t.map(e => parseInt(e, 10))
                }
            }, t.getMid = function(e) {
                const n = t.matchPrefix(e, 'a=mid:')[0]
                if (n) return n.substring(6)
            }, t.parseFingerprint = function(e) {
                const t = e.substring(14).split(' ')
                return {
                    algorithm: t[0].toLowerCase(),
                    value: t[1].toUpperCase()
                }
            }, t.getDtlsParameters = function(e, n) {
                return {
                    role: 'auto',
                    fingerprints: t.matchPrefix(e + n, 'a=fingerprint:').map(t.parseFingerprint)
                }
            }, t.writeDtlsParameters = function(e, t) {
                let n = 'a=setup:' + t + '\r\n'
                return e.fingerprints.forEach(e => {
                    n += 'a=fingerprint:' + e.algorithm + ' ' + e.value + '\r\n'
                }), n
            }, t.parseCryptoLine = function(e) {
                const t = e.substring(9).split(' ')
                return {
                    tag: parseInt(t[0], 10),
                    cryptoSuite: t[1],
                    keyParams: t[2],
                    sessionParams: t.slice(3)
                }
            }, t.writeCryptoLine = function(e) {
                return 'a=crypto:' + e.tag + ' ' + e.cryptoSuite + ' ' + (typeof e.keyParams === 'object' ? t.writeCryptoKeyParams(e.keyParams) : e.keyParams) + (e.sessionParams ? ' ' + e.sessionParams.join(' ') : '') + '\r\n'
            }, t.parseCryptoKeyParams = function(e) {
                if (e.indexOf('inline:') !== 0) return null
                const t = e.substring(7).split('|')
                return {
                    keyMethod: 'inline',
                    keySalt: t[0],
                    lifeTime: t[1],
                    mkiValue: t[2] ? t[2].split(':')[0] : void 0,
                    mkiLength: t[2] ? t[2].split(':')[1] : void 0
                }
            }, t.writeCryptoKeyParams = function(e) {
                return e.keyMethod + ':' + e.keySalt + (e.lifeTime ? '|' + e.lifeTime : '') + (e.mkiValue && e.mkiLength ? '|' + e.mkiValue + ':' + e.mkiLength : '')
            }, t.getCryptoParameters = function(e, n) {
                return t.matchPrefix(e + n, 'a=crypto:').map(t.parseCryptoLine)
            }, t.getIceParameters = function(e, n) {
                const o = t.matchPrefix(e + n, 'a=ice-ufrag:')[0]
                const r = t.matchPrefix(e + n, 'a=ice-pwd:')[0]
                return o && r ? {
                    usernameFragment: o.substring(12),
                    password: r.substring(10)
                } : null
            }, t.writeIceParameters = function(e) {
                let t = 'a=ice-ufrag:' + e.usernameFragment + '\r\na=ice-pwd:' + e.password + '\r\n'
                return e.iceLite && (t += 'a=ice-lite\r\n'), t
            }, t.parseRtpParameters = function(e) {
                const n = {
                    codecs: [],
                    headerExtensions: [],
                    fecMechanisms: [],
                    rtcp: []
                }
                const o = t.splitLines(e)[0].split(' ')
                n.profile = o[2]
                for (let r = 3; r < o.length; r++) {
                    const a = o[r]
                    const i = t.matchPrefix(e, 'a=rtpmap:' + a + ' ')[0]
                    if (i) {
                        const o = t.parseRtpMap(i)
                        const r = t.matchPrefix(e, 'a=fmtp:' + a + ' ')
                        switch (o.parameters = r.length ? t.parseFmtp(r[0]) : {}, o.rtcpFeedback = t.matchPrefix(e, 'a=rtcp-fb:' + a + ' ').map(t.parseRtcpFb), n.codecs.push(o), o.name.toUpperCase()) {
                            case 'RED':
                            case 'ULPFEC':
                                n.fecMechanisms.push(o.name.toUpperCase())
                        }
                    }
                }
                t.matchPrefix(e, 'a=extmap:').forEach(e => {
                    n.headerExtensions.push(t.parseExtmap(e))
                })
                const r = t.matchPrefix(e, 'a=rtcp-fb:* ').map(t.parseRtcpFb)
                return n.codecs.forEach(e => {
                    r.forEach(t => {
                        e.rtcpFeedback.find(e => e.type === t.type && e.parameter === t.parameter) || e.rtcpFeedback.push(t)
                    })
                }), n
            }, t.writeRtpDescription = function(e, n) {
                let o = ''
                o += 'm=' + e + ' ', o += n.codecs.length > 0 ? '9' : '0', o += ' ' + (n.profile || 'UDP/TLS/RTP/SAVPF') + ' ', o += n.codecs.map(e => void 0 !== e.preferredPayloadType ? e.preferredPayloadType : e.payloadType).join(' ') + '\r\n', o += 'c=IN IP4 0.0.0.0\r\n', o += 'a=rtcp:9 IN IP4 0.0.0.0\r\n', n.codecs.forEach(e => {
                    o += t.writeRtpMap(e), o += t.writeFmtp(e), o += t.writeRtcpFb(e)
                })
                let r = 0
                return n.codecs.forEach(e => {
                    e.maxptime > r && (r = e.maxptime)
                }), r > 0 && (o += 'a=maxptime:' + r + '\r\n'), n.headerExtensions && n.headerExtensions.forEach(e => {
                    o += t.writeExtmap(e)
                }), o
            }, t.parseRtpEncodingParameters = function(e) {
                const n = []
                const o = t.parseRtpParameters(e)
                const r = o.fecMechanisms.indexOf('RED') !== -1
                const a = o.fecMechanisms.indexOf('ULPFEC') !== -1
                const i = t.matchPrefix(e, 'a=ssrc:').map(e => t.parseSsrcMedia(e)).filter(e => e.attribute === 'cname')
                const s = i.length > 0 && i[0].ssrc
                let c
                const l = t.matchPrefix(e, 'a=ssrc-group:FID').map(e => e.substring(17).split(' ').map(e => parseInt(e, 10)))
                l.length > 0 && l[0].length > 1 && l[0][0] === s && (c = l[0][1]), o.codecs.forEach(e => {
                    if (e.name.toUpperCase() === 'RTX' && e.parameters.apt) {
                        let t = {
                            ssrc: s,
                            codecPayloadType: parseInt(e.parameters.apt, 10)
                        }
                        s && c && (t.rtx = {
                            ssrc: c
                        }), n.push(t), r && (t = JSON.parse(JSON.stringify(t)), t.fec = {
                            ssrc: s,
                            mechanism: a ? 'red+ulpfec' : 'red'
                        }, n.push(t))
                    }
                }), n.length === 0 && s && n.push({
                    ssrc: s
                })
                let u = t.matchPrefix(e, 'b=')
                return u.length && (u = u[0].indexOf('b=TIAS:') === 0 ? parseInt(u[0].substring(7), 10) : u[0].indexOf('b=AS:') === 0 ? 1e3 * parseInt(u[0].substring(5), 10) * 0.95 - 16e3 : void 0, n.forEach(e => {
                    e.maxBitrate = u
                })), n
            }, t.parseRtcpParameters = function(e) {
                const n = {}
                const o = t.matchPrefix(e, 'a=ssrc:').map(e => t.parseSsrcMedia(e)).filter(e => e.attribute === 'cname')[0]
                o && (n.cname = o.value, n.ssrc = o.ssrc)
                const r = t.matchPrefix(e, 'a=rtcp-rsize')
                n.reducedSize = r.length > 0, n.compound = r.length === 0
                const a = t.matchPrefix(e, 'a=rtcp-mux')
                return n.mux = a.length > 0, n
            }, t.writeRtcpParameters = function(e) {
                let t = ''
                return e.reducedSize && (t += 'a=rtcp-rsize\r\n'), e.mux && (t += 'a=rtcp-mux\r\n'), void 0 !== e.ssrc && e.cname && (t += 'a=ssrc:' + e.ssrc + ' cname:' + e.cname + '\r\n'), t
            }, t.parseMsid = function(e) {
                let n
                const o = t.matchPrefix(e, 'a=msid:')
                if (o.length === 1) {
                    return n = o[0].substring(7).split(' '), {
                        stream: n[0],
                        track: n[1]
                    }
                }
                const r = t.matchPrefix(e, 'a=ssrc:').map(e => t.parseSsrcMedia(e)).filter(e => e.attribute === 'msid')
                return r.length > 0 ? (n = r[0].value.split(' '), {
                    stream: n[0],
                    track: n[1]
                }) : void 0
            }, t.parseSctpDescription = function(e) {
                const n = t.parseMLine(e)
                const o = t.matchPrefix(e, 'a=max-message-size:')
                let r
                o.length > 0 && (r = parseInt(o[0].substring(19), 10)), isNaN(r) && (r = 65536)
                const a = t.matchPrefix(e, 'a=sctp-port:')
                if (a.length > 0) {
                    return {
                        port: parseInt(a[0].substring(12), 10),
                        protocol: n.fmt,
                        maxMessageSize: r
                    }
                }
                const i = t.matchPrefix(e, 'a=sctpmap:')
                if (i.length > 0) {
                    const e = i[0].substring(10).split(' ')
                    return {
                        port: parseInt(e[0], 10),
                        protocol: e[1],
                        maxMessageSize: r
                    }
                }
            }, t.writeSctpDescription = function(e, t) {
                let n = []
                return n = e.protocol !== 'DTLS/SCTP' ? ['m=' + e.kind + ' 9 ' + e.protocol + ' ' + t.protocol + '\r\n', 'c=IN IP4 0.0.0.0\r\n', 'a=sctp-port:' + t.port + '\r\n'] : ['m=' + e.kind + ' 9 ' + e.protocol + ' ' + t.port + '\r\n', 'c=IN IP4 0.0.0.0\r\n', 'a=sctpmap:' + t.port + ' ' + t.protocol + ' 65535\r\n'], void 0 !== t.maxMessageSize && n.push('a=max-message-size:' + t.maxMessageSize + '\r\n'), n.join('')
            }, t.generateSessionId = function() {
                return Math.random().toString().substr(2, 22)
            }, t.writeSessionBoilerplate = function(e, n, o) {
                let r
                const a = void 0 !== n ? n : 2
                return r = e || t.generateSessionId(), 'v=0\r\no=' + (o || 'thisisadapterortc') + ' ' + r + ' ' + a + ' IN IP4 127.0.0.1\r\ns=-\r\nt=0 0\r\n'
            }, t.getDirection = function(e, n) {
                const o = t.splitLines(e)
                for (let e = 0; e < o.length; e++) {
                    switch (o[e]) {
                        case 'a=sendrecv':
                        case 'a=sendonly':
                        case 'a=recvonly':
                        case 'a=inactive':
                            return o[e].substring(2)
                    }
                }
                return n ? t.getDirection(n) : 'sendrecv'
            }, t.getKind = function(e) {
                return t.splitLines(e)[0].split(' ')[0].substring(2)
            }, t.isRejected = function(e) {
                return e.split(' ', 2)[1] === '0'
            }, t.parseMLine = function(e) {
                const n = t.splitLines(e)[0].substring(2).split(' ')
                return {
                    kind: n[0],
                    port: parseInt(n[1], 10),
                    protocol: n[2],
                    fmt: n.slice(3).join(' ')
                }
            }, t.parseOLine = function(e) {
                const n = t.matchPrefix(e, 'o=')[0].substring(2).split(' ')
                return {
                    username: n[0],
                    sessionId: n[1],
                    sessionVersion: parseInt(n[2], 10),
                    netType: n[3],
                    addressType: n[4],
                    address: n[5]
                }
            }, t.isValidSDP = function(e) {
                if (typeof e !== 'string' || e.length === 0) return !1
                const n = t.splitLines(e)
                for (let e = 0; e < n.length; e++) { if (n[e].length < 2 || n[e].charAt(1) !== '=') return !1 }
                return !0
            }, e.exports = t
        },
        61: (e, t, n) => {
            var o = n(698).default

            function r() {
                'use strict'
                e.exports = r = function() {
                    return t
                }, e.exports.__esModule = !0, e.exports.default = e.exports
                var t = {}
                var n = Object.prototype
                var a = n.hasOwnProperty
                var i = Object.defineProperty || function(e, t, n) {
                    e[t] = n.value
                }
                var s = typeof Symbol === 'function' ? Symbol : {}
                var c = s.iterator || '@@iterator'
                var l = s.asyncIterator || '@@asyncIterator'
                var u = s.toStringTag || '@@toStringTag'

                function d(e, t, n) {
                    return Object.defineProperty(e, t, {
                        value: n,
                        enumerable: !0,
                        configurable: !0,
                        writable: !0
                    }), e[t]
                }
                try {
                    d({}, '')
                } catch (e) {
                    d = function(e, t, n) {
                        return e[t] = n
                    }
                }

                function p(e, t, n, o) {
                    var r = t && t.prototype instanceof m ? t : m
                    var a = Object.create(r.prototype)
                    var s = new R(o || [])
                    return i(a, '_invoke', {
                        value: P(e, n, s)
                    }), a
                }

                function h(e, t, n) {
                    try {
                        return {
                            type: 'normal',
                            arg: e.call(t, n)
                        }
                    } catch (e) {
                        return {
                            type: 'throw',
                            arg: e
                        }
                    }
                }
                t.wrap = p
                var f = {}

                function m() {}

                function v() {}

                function g() {}
                var y = {}
                d(y, c, function() {
                    return this
                })
                var b = Object.getPrototypeOf
                var k = b && b(b(x([])))
                k && k !== n && a.call(k, c) && (y = k)
                var S = g.prototype = m.prototype = Object.create(y)

                function C(e) {
                    ['next', 'throw', 'return'].forEach(function(t) {
                        d(e, t, function(e) {
                            return this._invoke(t, e)
                        })
                    })
                }

                function w(e, t) {
                    function n(r, i, s, c) {
                        var l = h(e[r], e, i)
                        if (l.type !== 'throw') {
                            var u = l.arg
                            var d = u.value
                            return d && o(d) == 'object' && a.call(d, '__await') ? t.resolve(d.__await).then(function(e) {
                                n('next', e, s, c)
                            }, function(e) {
                                n('throw', e, s, c)
                            }) : t.resolve(d).then(function(e) {
                                u.value = e, s(u)
                            }, function(e) {
                                return n('throw', e, s, c)
                            })
                        }
                        c(l.arg)
                    }
                    var r
                    i(this, '_invoke', {
                        value: function(e, o) {
                            function a() {
                                return new t(function(t, r) {
                                    n(e, o, t, r)
                                })
                            }
                            return r = r ? r.then(a, a) : a()
                        }
                    })
                }

                function P(e, t, n) {
                    var o = 'suspendedStart'
                    return function(r, a) {
                        if (o === 'executing') throw new Error('Generator is already running')
                        if (o === 'completed') {
                            if (r === 'throw') throw a
                            return {
                                value: void 0,
                                done: !0
                            }
                        }
                        for (n.method = r, n.arg = a; ;) {
                            var i = n.delegate
                            if (i) {
                                var s = T(i, n)
                                if (s) {
                                    if (s === f) continue
                                    return s
                                }
                            }
                            if (n.method === 'next') n.sent = n._sent = n.arg
                            else if (n.method === 'throw') {
                                if (o === 'suspendedStart') throw o = 'completed', n.arg
                                n.dispatchException(n.arg)
                            } else n.method === 'return' && n.abrupt('return', n.arg)
                            o = 'executing'
                            var c = h(e, t, n)
                            if (c.type === 'normal') {
                                if (o = n.done ? 'completed' : 'suspendedYield', c.arg === f) continue
                                return {
                                    value: c.arg,
                                    done: n.done
                                }
                            }
                            c.type === 'throw' && (o = 'completed', n.method = 'throw', n.arg = c.arg)
                        }
                    }
                }

                function T(e, t) {
                    var n = t.method
                    var o = e.iterator[n]
                    if (void 0 === o) return t.delegate = null, n === 'throw' && e.iterator.return && (t.method = 'return', t.arg = void 0, T(e, t), t.method === 'throw') || n !== 'return' && (t.method = 'throw', t.arg = new TypeError("The iterator does not provide a '" + n + "' method")), f
                    var r = h(o, e.iterator, t.arg)
                    if (r.type === 'throw') return t.method = 'throw', t.arg = r.arg, t.delegate = null, f
                    var a = r.arg
                    return a ? a.done ? (t[e.resultName] = a.value, t.next = e.nextLoc, t.method !== 'return' && (t.method = 'next', t.arg = void 0), t.delegate = null, f) : a : (t.method = 'throw', t.arg = new TypeError('iterator result is not an object'), t.delegate = null, f)
                }

                function _(e) {
                    var t = {
                        tryLoc: e[0]
                    }
                    1 in e && (t.catchLoc = e[1]), 2 in e && (t.finallyLoc = e[2], t.afterLoc = e[3]), this.tryEntries.push(t)
                }

                function D(e) {
                    var t = e.completion || {}
                    t.type = 'normal', delete t.arg, e.completion = t
                }

                function R(e) {
                    this.tryEntries = [{
                        tryLoc: 'root'
                    }], e.forEach(_, this), this.reset(!0)
                }

                function x(e) {
                    if (e) {
                        var t = e[c]
                        if (t) return t.call(e)
                        if (typeof e.next === 'function') return e
                        if (!isNaN(e.length)) {
                            var n = -1
                            var o = function t() {
                                for (; ++n < e.length;) { if (a.call(e, n)) return t.value = e[n], t.done = !1, t }
                                return t.value = void 0, t.done = !0, t
                            }
                            return o.next = o
                        }
                    }
                    return {
                        next: I
                    }
                }

                function I() {
                    return {
                        value: void 0,
                        done: !0
                    }
                }
                return v.prototype = g, i(S, 'constructor', {
                    value: g,
                    configurable: !0
                }), i(g, 'constructor', {
                    value: v,
                    configurable: !0
                }), v.displayName = d(g, u, 'GeneratorFunction'), t.isGeneratorFunction = function(e) {
                    var t = typeof e === 'function' && e.constructor
                    return !!t && (t === v || (t.displayName || t.name) === 'GeneratorFunction')
                }, t.mark = function(e) {
                    return Object.setPrototypeOf ? Object.setPrototypeOf(e, g) : (e.__proto__ = g, d(e, u, 'GeneratorFunction')), e.prototype = Object.create(S), e
                }, t.awrap = function(e) {
                    return {
                        __await: e
                    }
                }, C(w.prototype), d(w.prototype, l, function() {
                    return this
                }), t.AsyncIterator = w, t.async = function(e, n, o, r, a) {
                    void 0 === a && (a = Promise)
                    var i = new w(p(e, n, o, r), a)
                    return t.isGeneratorFunction(n) ? i : i.next().then(function(e) {
                        return e.done ? e.value : i.next()
                    })
                }, C(S), d(S, u, 'Generator'), d(S, c, function() {
                    return this
                }), d(S, 'toString', function() {
                    return '[object Generator]'
                }), t.keys = function(e) {
                    var t = Object(e)
                    var n = []
                    for (var o in t) n.push(o)
                    return n.reverse(),
                    function e() {
                        for (; n.length;) {
                            var o = n.pop()
                            if (o in t) return e.value = o, e.done = !1, e
                        }
                        return e.done = !0, e
                    }
                }, t.values = x, R.prototype = {
                    constructor: R,
                    reset: function(e) {
                        if (this.prev = 0, this.next = 0, this.sent = this._sent = void 0, this.done = !1, this.delegate = null, this.method = 'next', this.arg = void 0, this.tryEntries.forEach(D), !e) { for (var t in this) t.charAt(0) === 't' && a.call(this, t) && !isNaN(+t.slice(1)) && (this[t] = void 0) }
                    },
                    stop: function() {
                        this.done = !0
                        var e = this.tryEntries[0].completion
                        if (e.type === 'throw') throw e.arg
                        return this.rval
                    },
                    dispatchException: function(e) {
                        if (this.done) throw e
                        var t = this

                        function n(n, o) {
                            return i.type = 'throw', i.arg = e, t.next = n, o && (t.method = 'next', t.arg = void 0), !!o
                        }
                        for (var o = this.tryEntries.length - 1; o >= 0; --o) {
                            var r = this.tryEntries[o]
                            var i = r.completion
                            if (r.tryLoc === 'root') return n('end')
                            if (r.tryLoc <= this.prev) {
                                var s = a.call(r, 'catchLoc')
                                var c = a.call(r, 'finallyLoc')
                                if (s && c) {
                                    if (this.prev < r.catchLoc) return n(r.catchLoc, !0)
                                    if (this.prev < r.finallyLoc) return n(r.finallyLoc)
                                } else if (s) {
                                    if (this.prev < r.catchLoc) return n(r.catchLoc, !0)
                                } else {
                                    if (!c) throw new Error('try statement without catch or finally')
                                    if (this.prev < r.finallyLoc) return n(r.finallyLoc)
                                }
                            }
                        }
                    },
                    abrupt: function(e, t) {
                        for (var n = this.tryEntries.length - 1; n >= 0; --n) {
                            var o = this.tryEntries[n]
                            if (o.tryLoc <= this.prev && a.call(o, 'finallyLoc') && this.prev < o.finallyLoc) {
                                var r = o
                                break
                            }
                        }
                        r && (e === 'break' || e === 'continue') && r.tryLoc <= t && t <= r.finallyLoc && (r = null)
                        var i = r ? r.completion : {}
                        return i.type = e, i.arg = t, r ? (this.method = 'next', this.next = r.finallyLoc, f) : this.complete(i)
                    },
                    complete: function(e, t) {
                        if (e.type === 'throw') throw e.arg
                        return e.type === 'break' || e.type === 'continue' ? this.next = e.arg : e.type === 'return' ? (this.rval = this.arg = e.arg, this.method = 'return', this.next = 'end') : e.type === 'normal' && t && (this.next = t), f
                    },
                    finish: function(e) {
                        for (var t = this.tryEntries.length - 1; t >= 0; --t) {
                            var n = this.tryEntries[t]
                            if (n.finallyLoc === e) return this.complete(n.completion, n.afterLoc), D(n), f
                        }
                    },
                    catch: function(e) {
                        for (var t = this.tryEntries.length - 1; t >= 0; --t) {
                            var n = this.tryEntries[t]
                            if (n.tryLoc === e) {
                                var o = n.completion
                                if (o.type === 'throw') {
                                    var r = o.arg
                                    D(n)
                                }
                                return r
                            }
                        }
                        throw new Error('illegal catch attempt')
                    },
                    delegateYield: function(e, t, n) {
                        return this.delegate = {
                            iterator: x(e),
                            resultName: t,
                            nextLoc: n
                        }, this.method === 'next' && (this.arg = void 0), f
                    }
                }, t
            }
            e.exports = r, e.exports.__esModule = !0, e.exports.default = e.exports
        },
        698: e => {
            function t(n) {
                return e.exports = t = typeof Symbol === 'function' && typeof Symbol.iterator === 'symbol' ? function(e) {
                    return typeof e
                } : function(e) {
                    return e && typeof Symbol === 'function' && e.constructor === Symbol && e !== Symbol.prototype ? 'symbol' : typeof e
                }, e.exports.__esModule = !0, e.exports.default = e.exports, t(n)
            }
            e.exports = t, e.exports.__esModule = !0, e.exports.default = e.exports
        },
        687: (e, t, n) => {
            var o = n(61)()
            e.exports = o
            try {
                regeneratorRuntime = o
            } catch (e) {
                typeof globalThis === 'object' ? globalThis.regeneratorRuntime = o : Function('r', 'regeneratorRuntime = r')(o)
            }
        }
    }
    var t = {}

    function n(o) {
        var r = t[o]
        if (void 0 !== r) return r.exports
        var a = t[o] = {
            exports: {}
        }
        return e[o](a, a.exports, n), a.exports
    }
    n.n = e => {
        var t = e && e.__esModule ? () => e.default : () => e
        return n.d(t, {
            a: t
        }), t
    }, n.d = (e, t) => {
        for (var o in t) {
            n.o(t, o) && !n.o(e, o) && Object.defineProperty(e, o, {
                enumerable: !0,
                get: t[o]
            })
        }
    }, n.o = (e, t) => Object.prototype.hasOwnProperty.call(e, t), n.r = e => {
        typeof Symbol !== 'undefined' && Symbol.toStringTag && Object.defineProperty(e, Symbol.toStringTag, {
            value: 'Module'
        }), Object.defineProperty(e, '__esModule', {
            value: !0
        })
    }
    var o = {}
    for (var r in (() => {
        'use strict'
        n.r(o), n.d(o, {
            Verto: () => Dt,
            VertoCMan: () => Ie,
            VertoCallcenter: () => gt,
            VertoConfMan: () => De,
            VertoDialog: () => mt,
            VertoLiveArray: () => Pe,
            default: () => xt,
            fakeexport: () => Pt,
            verto: () => Rt
        })
        var e = {}
        n.r(e), n.d(e, {
            fixNegotiationNeeded: () => F,
            shimAddTrackRemoveTrack: () => N,
            shimAddTrackRemoveTrackWithNative: () => A,
            shimGetDisplayMedia: () => E,
            shimGetSendersWithDtmf: () => L,
            shimGetStats: () => V,
            shimGetUserMedia: () => I,
            shimMediaStream: () => M,
            shimOnTrack: () => O,
            shimPeerConnection: () => U,
            shimSenderReceiverGetStats: () => j
        })
        var t = {}
        n.r(t), n.d(t, {
            shimAddTransceiver: () => X,
            shimCreateAnswer: () => Q,
            shimCreateOffer: () => $,
            shimGetDisplayMedia: () => G,
            shimGetParameters: () => Y,
            shimGetUserMedia: () => B,
            shimOnTrack: () => W,
            shimPeerConnection: () => H,
            shimRTCDataChannel: () => K,
            shimReceiverGetStats: () => q,
            shimRemoveStream: () => J,
            shimSenderGetStats: () => z
        })
        var r = {}
        n.r(r), n.d(r, {
            shimAudioContext: () => se,
            shimCallbacksAPI: () => te,
            shimConstraints: () => oe,
            shimCreateOfferLegacy: () => ie,
            shimGetUserMedia: () => ne,
            shimLocalStreamsAPI: () => Z,
            shimRTCIceServerUrls: () => re,
            shimRemoteStreamsAPI: () => ee,
            shimTrackEventTransceiver: () => ae
        })
        var a = {}

        function i(e, t, n, o, r, a, i) {
            try {
                var s = e[a](i)
                var c = s.value
            } catch (e) {
                return void n(e)
            }
            s.done ? t(c) : Promise.resolve(c).then(o, r)
        }

        function s(e) {
            return function() {
                var t = this
                var n = arguments
                return new Promise(function(o, r) {
                    var a = e.apply(t, n)

                    function s(e) {
                        i(a, o, r, s, c, 'next', e)
                    }

                    function c(e) {
                        i(a, o, r, s, c, 'throw', e)
                    }
                    s(void 0)
                })
            }
        }

        function c(e) {
            return c = typeof Symbol === 'function' && typeof Symbol.iterator === 'symbol' ? function(e) {
                return typeof e
            } : function(e) {
                return e && typeof Symbol === 'function' && e.constructor === Symbol && e !== Symbol.prototype ? 'symbol' : typeof e
            }, c(e)
        }

        function l(e) {
            var t = (function(e, t) {
                if (c(e) !== 'object' || e === null) return e
                var n = e[Symbol.toPrimitive]
                if (void 0 !== n) {
                    var o = n.call(e, 'string')
                    if (c(o) !== 'object') return o
                    throw new TypeError('@@toPrimitive must return a primitive value.')
                }
                return String(e)
            }(e))
            return c(t) === 'symbol' ? t : String(t)
        }

        function u(e, t, n) {
            return (t = l(t)) in e ? Object.defineProperty(e, t, {
                value: n,
                enumerable: !0,
                configurable: !0,
                writable: !0
            }) : e[t] = n, e
        }

        function d(e) {
            throw new TypeError('"' + e + '" is read-only')
        }

        function p(e, t) {
            if (!(e instanceof t)) throw new TypeError('Cannot call a class as a function')
        }

        function h(e, t) {
            for (var n = 0; n < t.length; n++) {
                var o = t[n]
                o.enumerable = o.enumerable || !1, o.configurable = !0, 'value' in o && (o.writable = !0), Object.defineProperty(e, l(o.key), o)
            }
        }

        function f(e, t, n) {
            return t && h(e.prototype, t), n && h(e, n), Object.defineProperty(e, 'prototype', {
                writable: !1
            }), e
        }
        n.r(a), n.d(a, {
            removeExtmapAllowMixed: () => me,
            shimAddIceCandidateNullOrEmpty: () => ve,
            shimConnectionState: () => fe,
            shimMaxMessageSize: () => pe,
            shimParameterlessSetLocalDescription: () => ge,
            shimRTCIceCandidate: () => ue,
            shimRTCIceCandidateRelayProtocol: () => de,
            shimSendThrowTypeError: () => he
        })
        var m = n(687)
        var v = n.n(m)
        let g = !0
        let y = !0

        function b(e, t, n) {
            const o = e.match(t)
            return o && o.length >= n && parseInt(o[n], 10)
        }

        function k(e, t, n) {
            if (!e.RTCPeerConnection) return
            const o = e.RTCPeerConnection.prototype
            const r = o.addEventListener
            o.addEventListener = function(e, o) {
                if (e !== t) return r.apply(this, arguments)
                const a = e => {
                    const t = n(e)
                    t && (o.handleEvent ? o.handleEvent(t) : o(t))
                }
                return this._eventMap = this._eventMap || {}, this._eventMap[t] || (this._eventMap[t] = new Map()), this._eventMap[t].set(o, a), r.apply(this, [e, a])
            }
            const a = o.removeEventListener
            o.removeEventListener = function(e, n) {
                if (e !== t || !this._eventMap || !this._eventMap[t]) return a.apply(this, arguments)
                if (!this._eventMap[t].has(n)) return a.apply(this, arguments)
                const o = this._eventMap[t].get(n)
                return this._eventMap[t].delete(n), this._eventMap[t].size === 0 && delete this._eventMap[t], Object.keys(this._eventMap).length === 0 && delete this._eventMap, a.apply(this, [e, o])
            }, Object.defineProperty(o, 'on' + t, {
                get() {
                    return this['_on' + t]
                },
                set(e) {
                    this['_on' + t] && (this.removeEventListener(t, this['_on' + t]), delete this['_on' + t]), e && this.addEventListener(t, this['_on' + t] = e)
                },
                enumerable: !0,
                configurable: !0
            })
        }

        function S(e) {
            return typeof e !== 'boolean' ? new Error('Argument type: ' + typeof e + '. Please use a boolean.') : (g = e, e ? 'adapter.js logging disabled' : 'adapter.js logging enabled')
        }

        function C(e) {
            return typeof e !== 'boolean' ? new Error('Argument type: ' + typeof e + '. Please use a boolean.') : (y = !e, 'adapter.js deprecation warnings ' + (e ? 'disabled' : 'enabled'))
        }

        function w() {
            if (typeof window === 'object') {
                if (g) return
                typeof console !== 'undefined' && typeof console.log === 'function' && console.log.apply(console, arguments)
            }
        }

        function P(e, t) {
            y && console.warn(e + ' is deprecated, please use ' + t + ' instead.')
        }

        function T(e) {
            return Object.prototype.toString.call(e) === '[object Object]'
        }

        function _(e) {
            return T(e) ? Object.keys(e).reduce(function(t, n) {
                const o = T(e[n])
                const r = o ? _(e[n]) : e[n]
                const a = o && !Object.keys(r).length
                return void 0 === r || a ? t : Object.assign(t, {
                    [n]: r
                })
            }, {}) : e
        }

        function D(e, t, n) {
            t && !n.has(t.id) && (n.set(t.id, t), Object.keys(t).forEach(o => {
                o.endsWith('Id') ? D(e, e.get(t[o]), n) : o.endsWith('Ids') && t[o].forEach(t => {
                    D(e, e.get(t), n)
                })
            }))
        }

        function R(e, t, n) {
            const o = n ? 'outbound-rtp' : 'inbound-rtp'
            const r = new Map()
            if (t === null) return r
            const a = []
            return e.forEach(e => {
                e.type === 'track' && e.trackIdentifier === t.id && a.push(e)
            }), a.forEach(t => {
                e.forEach(n => {
                    n.type === o && n.trackId === t.id && D(e, n, r)
                })
            }), r
        }
        const x = w

        function I(e, t) {
            const n = e && e.navigator
            if (!n.mediaDevices) return
            const o = function(e) {
                if (typeof e !== 'object' || e.mandatory || e.optional) return e
                const t = {}
                return Object.keys(e).forEach(n => {
                    if (n === 'require' || n === 'advanced' || n === 'mediaSource') return
                    const o = typeof e[n] === 'object' ? e[n] : {
                        ideal: e[n]
                    }
                    void 0 !== o.exact && typeof o.exact === 'number' && (o.min = o.max = o.exact)
                    const r = function(e, t) {
                        return e ? e + t.charAt(0).toUpperCase() + t.slice(1) : t === 'deviceId' ? 'sourceId' : t
                    }
                    if (void 0 !== o.ideal) {
                        t.optional = t.optional || []
                        let e = {}
                        typeof o.ideal === 'number' ? (e[r('min', n)] = o.ideal, t.optional.push(e), e = {}, e[r('max', n)] = o.ideal, t.optional.push(e)) : (e[r('', n)] = o.ideal, t.optional.push(e))
                    }
                    void 0 !== o.exact && typeof o.exact !== 'number' ? (t.mandatory = t.mandatory || {}, t.mandatory[r('', n)] = o.exact) : ['min', 'max'].forEach(e => {
                        void 0 !== o[e] && (t.mandatory = t.mandatory || {}, t.mandatory[r(e, n)] = o[e])
                    })
                }), e.advanced && (t.optional = (t.optional || []).concat(e.advanced)), t
            }
            const r = function(e, r) {
                if (t.version >= 61) return r(e)
                if ((e = JSON.parse(JSON.stringify(e))) && typeof e.audio === 'object') {
                    const t = function(e, t, n) {
                        t in e && !(n in e) && (e[n] = e[t], delete e[t])
                    }
                    t((e = JSON.parse(JSON.stringify(e))).audio, 'autoGainControl', 'googAutoGainControl'), t(e.audio, 'noiseSuppression', 'googNoiseSuppression'), e.audio = o(e.audio)
                }
                if (e && typeof e.video === 'object') {
                    let a = e.video.facingMode
                    a = a && (typeof a === 'object' ? a : {
                        ideal: a
                    })
                    const i = t.version < 66
                    if (a && (a.exact === 'user' || a.exact === 'environment' || a.ideal === 'user' || a.ideal === 'environment') && (!n.mediaDevices.getSupportedConstraints || !n.mediaDevices.getSupportedConstraints().facingMode || i)) {
                        let t
                        if (delete e.video.facingMode, a.exact === 'environment' || a.ideal === 'environment' ? t = ['back', 'rear'] : a.exact !== 'user' && a.ideal !== 'user' || (t = ['front']), t) {
                            return n.mediaDevices.enumerateDevices().then(n => {
                                let i = (n = n.filter(e => e.kind === 'videoinput')).find(e => t.some(t => e.label.toLowerCase().includes(t)))
                                return !i && n.length && t.includes('back') && (i = n[n.length - 1]), i && (e.video.deviceId = a.exact ? {
                                    exact: i.deviceId
                                } : {
                                    ideal: i.deviceId
                                }), e.video = o(e.video), x('chrome: ' + JSON.stringify(e)), r(e)
                            })
                        }
                    }
                    e.video = o(e.video)
                }
                return x('chrome: ' + JSON.stringify(e)), r(e)
            }
            const a = function(e) {
                return t.version >= 64 ? e : {
                    name: {
                        PermissionDeniedError: 'NotAllowedError',
                        PermissionDismissedError: 'NotAllowedError',
                        InvalidStateError: 'NotAllowedError',
                        DevicesNotFoundError: 'NotFoundError',
                        ConstraintNotSatisfiedError: 'OverconstrainedError',
                        TrackStartError: 'NotReadableError',
                        MediaDeviceFailedDueToShutdown: 'NotAllowedError',
                        MediaDeviceKillSwitchOn: 'NotAllowedError',
                        TabCaptureError: 'AbortError',
                        ScreenCaptureError: 'AbortError',
                        DeviceCaptureError: 'AbortError'
                    }[e.name] || e.name,
                    message: e.message,
                    constraint: e.constraint || e.constraintName,
                    toString() {
                        return this.name + (this.message && ': ') + this.message
                    }
                }
            }
            if (n.getUserMedia = function(e, t, o) {
                r(e, e => {
                    n.webkitGetUserMedia(e, t, e => {
                        o && o(a(e))
                    })
                })
            }, n.mediaDevices.getUserMedia) {
                const e = n.mediaDevices.getUserMedia.bind(n.mediaDevices)
                n.mediaDevices.getUserMedia = function(t) {
                    return r(t, t => e(t).then(e => {
                        if (t.audio && !e.getAudioTracks().length || t.video && !e.getVideoTracks().length) {
                            throw e.getTracks().forEach(e => {
                                e.stop()
                            }), new DOMException('', 'NotFoundError')
                        }
                        return e
                    }, e => Promise.reject(a(e))))
                }
            }
        }

        function E(e, t) {
            e.navigator.mediaDevices && 'getDisplayMedia' in e.navigator.mediaDevices || e.navigator.mediaDevices && (typeof t === 'function' ? e.navigator.mediaDevices.getDisplayMedia = function(n) {
                return t(n).then(t => {
                    const o = n.video && n.video.width
                    const r = n.video && n.video.height
                    const a = n.video && n.video.frameRate
                    return n.video = {
                        mandatory: {
                            chromeMediaSource: 'desktop',
                            chromeMediaSourceId: t,
                            maxFrameRate: a || 3
                        }
                    }, o && (n.video.mandatory.maxWidth = o), r && (n.video.mandatory.maxHeight = r), e.navigator.mediaDevices.getUserMedia(n)
                })
            } : console.error('shimGetDisplayMedia: getSourceId argument is not a function'))
        }

        function M(e) {
            e.MediaStream = e.MediaStream || e.webkitMediaStream
        }

        function O(e) {
            if (typeof e === 'object' && e.RTCPeerConnection && !('ontrack' in e.RTCPeerConnection.prototype)) {
                Object.defineProperty(e.RTCPeerConnection.prototype, 'ontrack', {
                    get() {
                        return this._ontrack
                    },
                    set(e) {
                        this._ontrack && this.removeEventListener('track', this._ontrack), this.addEventListener('track', this._ontrack = e)
                    },
                    enumerable: !0,
                    configurable: !0
                })
                const t = e.RTCPeerConnection.prototype.setRemoteDescription
                e.RTCPeerConnection.prototype.setRemoteDescription = function() {
                    return this._ontrackpoly || (this._ontrackpoly = t => {
                        t.stream.addEventListener('addtrack', n => {
                            let o
                            o = e.RTCPeerConnection.prototype.getReceivers ? this.getReceivers().find(e => e.track && e.track.id === n.track.id) : {
                                track: n.track
                            }
                            const r = new Event('track')
                            r.track = n.track, r.receiver = o, r.transceiver = {
                                receiver: o
                            }, r.streams = [t.stream], this.dispatchEvent(r)
                        }), t.stream.getTracks().forEach(n => {
                            let o
                            o = e.RTCPeerConnection.prototype.getReceivers ? this.getReceivers().find(e => e.track && e.track.id === n.id) : {
                                track: n
                            }
                            const r = new Event('track')
                            r.track = n, r.receiver = o, r.transceiver = {
                                receiver: o
                            }, r.streams = [t.stream], this.dispatchEvent(r)
                        })
                    }, this.addEventListener('addstream', this._ontrackpoly)), t.apply(this, arguments)
                }
            } else {
                k(e, 'track', e => (e.transceiver || Object.defineProperty(e, 'transceiver', {
                    value: {
                        receiver: e.receiver
                    }
                }), e))
            }
        }

        function L(e) {
            if (typeof e === 'object' && e.RTCPeerConnection && !('getSenders' in e.RTCPeerConnection.prototype) && 'createDTMFSender' in e.RTCPeerConnection.prototype) {
                const t = function(e, t) {
                    return {
                        track: t,
                        get dtmf() {
                            return void 0 === this._dtmf && (t.kind === 'audio' ? this._dtmf = e.createDTMFSender(t) : this._dtmf = null), this._dtmf
                        },
                        _pc: e
                    }
                }
                if (!e.RTCPeerConnection.prototype.getSenders) {
                    e.RTCPeerConnection.prototype.getSenders = function() {
                        return this._senders = this._senders || [], this._senders.slice()
                    }
                    const n = e.RTCPeerConnection.prototype.addTrack
                    e.RTCPeerConnection.prototype.addTrack = function(e, o) {
                        let r = n.apply(this, arguments)
                        return r || (r = t(this, e), this._senders.push(r)), r
                    }
                    const o = e.RTCPeerConnection.prototype.removeTrack
                    e.RTCPeerConnection.prototype.removeTrack = function(e) {
                        o.apply(this, arguments)
                        const t = this._senders.indexOf(e); t !== -1 && this._senders.splice(t, 1)
                    }
                }
                const n = e.RTCPeerConnection.prototype.addStream
                e.RTCPeerConnection.prototype.addStream = function(e) {
                    this._senders = this._senders || [], n.apply(this, [e]), e.getTracks().forEach(e => {
                        this._senders.push(t(this, e))
                    })
                }
                const o = e.RTCPeerConnection.prototype.removeStream
                e.RTCPeerConnection.prototype.removeStream = function(e) {
                    this._senders = this._senders || [], o.apply(this, [e]), e.getTracks().forEach(e => {
                        const t = this._senders.find(t => t.track === e)
                        t && this._senders.splice(this._senders.indexOf(t), 1)
                    })
                }
            } else if (typeof e === 'object' && e.RTCPeerConnection && 'getSenders' in e.RTCPeerConnection.prototype && 'createDTMFSender' in e.RTCPeerConnection.prototype && e.RTCRtpSender && !('dtmf' in e.RTCRtpSender.prototype)) {
                const t = e.RTCPeerConnection.prototype.getSenders
                e.RTCPeerConnection.prototype.getSenders = function() {
                    const e = t.apply(this, [])
                    return e.forEach(e => e._pc = this), e
                }, Object.defineProperty(e.RTCRtpSender.prototype, 'dtmf', {
                    get() {
                        return void 0 === this._dtmf && (this.track.kind === 'audio' ? this._dtmf = this._pc.createDTMFSender(this.track) : this._dtmf = null), this._dtmf
                    }
                })
            }
        }

        function V(e) {
            if (!e.RTCPeerConnection) return
            const t = e.RTCPeerConnection.prototype.getStats
            e.RTCPeerConnection.prototype.getStats = function() {
                const [e, n, o] = arguments
                if (arguments.length > 0 && typeof e === 'function') return t.apply(this, arguments)
                if (t.length === 0 && (arguments.length === 0 || typeof e !== 'function')) return t.apply(this, [])
                const r = function(e) {
                    const t = {}
                    return e.result().forEach(e => {
                        const n = {
                            id: e.id,
                            timestamp: e.timestamp,
                            type: {
                                localcandidate: 'local-candidate',
                                remotecandidate: 'remote-candidate'
                            }[e.type] || e.type
                        }
                        e.names().forEach(t => {
                            n[t] = e.stat(t)
                        }), t[n.id] = n
                    }), t
                }
                const a = function(e) {
                    return new Map(Object.keys(e).map(t => [t, e[t]]))
                }
                if (arguments.length >= 2) {
                    const o = function(e) {
                        n(a(r(e)))
                    }
                    return t.apply(this, [o, e])
                }
                return new Promise((e, n) => {
                    t.apply(this, [function(t) {
                        e(a(r(t)))
                    }, n])
                }).then(n, o)
            }
        }

        function j(e) {
            if (!(typeof e === 'object' && e.RTCPeerConnection && e.RTCRtpSender && e.RTCRtpReceiver)) return
            if (!('getStats' in e.RTCRtpSender.prototype)) {
                const t = e.RTCPeerConnection.prototype.getSenders
                t && (e.RTCPeerConnection.prototype.getSenders = function() {
                    const e = t.apply(this, [])
                    return e.forEach(e => e._pc = this), e
                })
                const n = e.RTCPeerConnection.prototype.addTrack
                n && (e.RTCPeerConnection.prototype.addTrack = function() {
                    const e = n.apply(this, arguments)
                    return e._pc = this, e
                }), e.RTCRtpSender.prototype.getStats = function() {
                    const e = this
                    return this._pc.getStats().then(t => R(t, e.track, !0))
                }
            }
            if (!('getStats' in e.RTCRtpReceiver.prototype)) {
                const t = e.RTCPeerConnection.prototype.getReceivers
                t && (e.RTCPeerConnection.prototype.getReceivers = function() {
                    const e = t.apply(this, [])
                    return e.forEach(e => e._pc = this), e
                }), k(e, 'track', e => (e.receiver._pc = e.srcElement, e)), e.RTCRtpReceiver.prototype.getStats = function() {
                    const e = this
                    return this._pc.getStats().then(t => R(t, e.track, !1))
                }
            }
            if (!('getStats' in e.RTCRtpSender.prototype) || !('getStats' in e.RTCRtpReceiver.prototype)) return
            const t = e.RTCPeerConnection.prototype.getStats
            e.RTCPeerConnection.prototype.getStats = function() {
                if (arguments.length > 0 && arguments[0] instanceof e.MediaStreamTrack) {
                    const e = arguments[0]
                    let t, n, o
                    return this.getSenders().forEach(n => {
                        n.track === e && (t ? o = !0 : t = n)
                    }), this.getReceivers().forEach(t => (t.track === e && (n ? o = !0 : n = t), t.track === e)), o || t && n ? Promise.reject(new DOMException('There are more than one sender or receiver for the track.', 'InvalidAccessError')) : t ? t.getStats() : n ? n.getStats() : Promise.reject(new DOMException('There is no sender or receiver for the track.', 'InvalidAccessError'))
                }
                return t.apply(this, arguments)
            }
        }

        function A(e) {
            e.RTCPeerConnection.prototype.getLocalStreams = function() {
                return this._shimmedLocalStreams = this._shimmedLocalStreams || {}, Object.keys(this._shimmedLocalStreams).map(e => this._shimmedLocalStreams[e][0])
            }
            const t = e.RTCPeerConnection.prototype.addTrack
            e.RTCPeerConnection.prototype.addTrack = function(e, n) {
                if (!n) return t.apply(this, arguments)
                this._shimmedLocalStreams = this._shimmedLocalStreams || {}
                const o = t.apply(this, arguments)
                return this._shimmedLocalStreams[n.id] ? this._shimmedLocalStreams[n.id].indexOf(o) === -1 && this._shimmedLocalStreams[n.id].push(o) : this._shimmedLocalStreams[n.id] = [n, o], o
            }
            const n = e.RTCPeerConnection.prototype.addStream
            e.RTCPeerConnection.prototype.addStream = function(e) {
                this._shimmedLocalStreams = this._shimmedLocalStreams || {}, e.getTracks().forEach(e => {
                    if (this.getSenders().find(t => t.track === e)) throw new DOMException('Track already exists.', 'InvalidAccessError')
                })
                const t = this.getSenders()
                n.apply(this, arguments)
                const o = this.getSenders().filter(e => t.indexOf(e) === -1)
                this._shimmedLocalStreams[e.id] = [e].concat(o)
            }
            const o = e.RTCPeerConnection.prototype.removeStream
            e.RTCPeerConnection.prototype.removeStream = function(e) {
                return this._shimmedLocalStreams = this._shimmedLocalStreams || {}, delete this._shimmedLocalStreams[e.id], o.apply(this, arguments)
            }
            const r = e.RTCPeerConnection.prototype.removeTrack
            e.RTCPeerConnection.prototype.removeTrack = function(e) {
                return this._shimmedLocalStreams = this._shimmedLocalStreams || {}, e && Object.keys(this._shimmedLocalStreams).forEach(t => {
                    const n = this._shimmedLocalStreams[t].indexOf(e); n !== -1 && this._shimmedLocalStreams[t].splice(n, 1), this._shimmedLocalStreams[t].length === 1 && delete this._shimmedLocalStreams[t]
                }), r.apply(this, arguments)
            }
        }

        function N(e, t) {
            if (!e.RTCPeerConnection) return
            if (e.RTCPeerConnection.prototype.addTrack && t.version >= 65) return A(e)
            const n = e.RTCPeerConnection.prototype.getLocalStreams
            e.RTCPeerConnection.prototype.getLocalStreams = function() {
                const e = n.apply(this)
                return this._reverseStreams = this._reverseStreams || {}, e.map(e => this._reverseStreams[e.id])
            }
            const o = e.RTCPeerConnection.prototype.addStream
            e.RTCPeerConnection.prototype.addStream = function(t) {
                if (this._streams = this._streams || {}, this._reverseStreams = this._reverseStreams || {}, t.getTracks().forEach(e => {
                    if (this.getSenders().find(t => t.track === e)) throw new DOMException('Track already exists.', 'InvalidAccessError')
                }), !this._reverseStreams[t.id]) {
                    const n = new e.MediaStream(t.getTracks())
                    this._streams[t.id] = n, this._reverseStreams[n.id] = t, t = n
                }
                o.apply(this, [t])
            }
            const r = e.RTCPeerConnection.prototype.removeStream

            function a(e, t) {
                let n = t.sdp
                return Object.keys(e._reverseStreams || []).forEach(t => {
                    const o = e._reverseStreams[t]
                    const r = e._streams[o.id]
                    n = n.replace(new RegExp(r.id, 'g'), o.id)
                }), new RTCSessionDescription({
                    type: t.type,
                    sdp: n
                })
            }
            e.RTCPeerConnection.prototype.removeStream = function(e) {
                this._streams = this._streams || {}, this._reverseStreams = this._reverseStreams || {}, r.apply(this, [this._streams[e.id] || e]), delete this._reverseStreams[this._streams[e.id] ? this._streams[e.id].id : e.id], delete this._streams[e.id]
            }, e.RTCPeerConnection.prototype.addTrack = function(t, n) {
                if (this.signalingState === 'closed') throw new DOMException("The RTCPeerConnection's signalingState is 'closed'.", 'InvalidStateError')
                const o = [].slice.call(arguments, 1)
                if (o.length !== 1 || !o[0].getTracks().find(e => e === t)) throw new DOMException('The adapter.js addTrack polyfill only supports a single  stream which is associated with the specified track.', 'NotSupportedError')
                if (this.getSenders().find(e => e.track === t)) throw new DOMException('Track already exists.', 'InvalidAccessError')
                this._streams = this._streams || {}, this._reverseStreams = this._reverseStreams || {}
                const r = this._streams[n.id]
                if (r) {
                    r.addTrack(t), Promise.resolve().then(() => {
                        this.dispatchEvent(new Event('negotiationneeded'))
                    })
                } else {
                    const o = new e.MediaStream([t])
                    this._streams[n.id] = o, this._reverseStreams[o.id] = n, this.addStream(o)
                }
                return this.getSenders().find(e => e.track === t)
            }, ['createOffer', 'createAnswer'].forEach(function(t) {
                const n = e.RTCPeerConnection.prototype[t]
                const o = {
                    [t]() {
                        const e = arguments
                        return arguments.length && typeof arguments[0] === 'function' ? n.apply(this, [t => {
                            const n = a(this, t)
                            e[0].apply(null, [n])
                        }, t => {
                            e[1] && e[1].apply(null, t)
                        }, arguments[2]]) : n.apply(this, arguments).then(e => a(this, e))
                    }
                }
                e.RTCPeerConnection.prototype[t] = o[t]
            })
            const i = e.RTCPeerConnection.prototype.setLocalDescription
            e.RTCPeerConnection.prototype.setLocalDescription = function() {
                return arguments.length && arguments[0].type ? (arguments[0] = (function(e, t) {
                    let n = t.sdp
                    return Object.keys(e._reverseStreams || []).forEach(t => {
                        const o = e._reverseStreams[t]
                        const r = e._streams[o.id]
                        n = n.replace(new RegExp(o.id, 'g'), r.id)
                    }), new RTCSessionDescription({
                        type: t.type,
                        sdp: n
                    })
                }(this, arguments[0])), i.apply(this, arguments)) : i.apply(this, arguments)
            }
            const s = Object.getOwnPropertyDescriptor(e.RTCPeerConnection.prototype, 'localDescription')
            Object.defineProperty(e.RTCPeerConnection.prototype, 'localDescription', {
                get() {
                    const e = s.get.apply(this)
                    return e.type === '' ? e : a(this, e)
                }
            }), e.RTCPeerConnection.prototype.removeTrack = function(e) {
                if (this.signalingState === 'closed') throw new DOMException("The RTCPeerConnection's signalingState is 'closed'.", 'InvalidStateError')
                if (!e._pc) throw new DOMException('Argument 1 of RTCPeerConnection.removeTrack does not implement interface RTCRtpSender.', 'TypeError')
                if (e._pc !== this) throw new DOMException('Sender was not created by this connection.', 'InvalidAccessError')
                let t
                this._streams = this._streams || {}, Object.keys(this._streams).forEach(n => {
                    this._streams[n].getTracks().find(t => e.track === t) && (t = this._streams[n])
                }), t && (t.getTracks().length === 1 ? this.removeStream(this._reverseStreams[t.id]) : t.removeTrack(e.track), this.dispatchEvent(new Event('negotiationneeded')))
            }
        }

        function U(e, t) {
            !e.RTCPeerConnection && e.webkitRTCPeerConnection && (e.RTCPeerConnection = e.webkitRTCPeerConnection), e.RTCPeerConnection && t.version < 53 && ['setLocalDescription', 'setRemoteDescription', 'addIceCandidate'].forEach(function(t) {
                const n = e.RTCPeerConnection.prototype[t]
                const o = {
                    [t]() {
                        return arguments[0] = new (t === 'addIceCandidate' ? e.RTCIceCandidate : e.RTCSessionDescription)(arguments[0]), n.apply(this, arguments)
                    }
                }
                e.RTCPeerConnection.prototype[t] = o[t]
            })
        }

        function F(e, t) {
            k(e, 'negotiationneeded', e => {
                const n = e.target
                if (!(t.version < 72 || n.getConfiguration && n.getConfiguration().sdpSemantics === 'plan-b') || n.signalingState === 'stable') return e
            })
        }

        function B(e, t) {
            const n = e && e.navigator
            const o = e && e.MediaStreamTrack
            if (n.getUserMedia = function(e, t, o) {
                P('navigator.getUserMedia', 'navigator.mediaDevices.getUserMedia'), n.mediaDevices.getUserMedia(e).then(t, o)
            }, !(t.version > 55 && 'autoGainControl' in n.mediaDevices.getSupportedConstraints())) {
                const e = function(e, t, n) {
                    t in e && !(n in e) && (e[n] = e[t], delete e[t])
                }
                const t = n.mediaDevices.getUserMedia.bind(n.mediaDevices)
                if (n.mediaDevices.getUserMedia = function(n) {
                    return typeof n === 'object' && typeof n.audio === 'object' && (n = JSON.parse(JSON.stringify(n)), e(n.audio, 'autoGainControl', 'mozAutoGainControl'), e(n.audio, 'noiseSuppression', 'mozNoiseSuppression')), t(n)
                }, o && o.prototype.getSettings) {
                    const t = o.prototype.getSettings
                    o.prototype.getSettings = function() {
                        const n = t.apply(this, arguments)
                        return e(n, 'mozAutoGainControl', 'autoGainControl'), e(n, 'mozNoiseSuppression', 'noiseSuppression'), n
                    }
                }
                if (o && o.prototype.applyConstraints) {
                    const t = o.prototype.applyConstraints
                    o.prototype.applyConstraints = function(n) {
                        return this.kind === 'audio' && typeof n === 'object' && (n = JSON.parse(JSON.stringify(n)), e(n, 'autoGainControl', 'mozAutoGainControl'), e(n, 'noiseSuppression', 'mozNoiseSuppression')), t.apply(this, [n])
                    }
                }
            }
        }

        function G(e, t) {
            e.navigator.mediaDevices && 'getDisplayMedia' in e.navigator.mediaDevices || e.navigator.mediaDevices && (e.navigator.mediaDevices.getDisplayMedia = function(n) {
                if (!n || !n.video) {
                    const e = new DOMException('getDisplayMedia without video constraints is undefined')
                    return e.name = 'NotFoundError', e.code = 8, Promise.reject(e)
                }
                return !0 === n.video ? n.video = {
                    mediaSource: t
                } : n.video.mediaSource = t, e.navigator.mediaDevices.getUserMedia(n)
            })
        }

        function W(e) {
            typeof e === 'object' && e.RTCTrackEvent && 'receiver' in e.RTCTrackEvent.prototype && !('transceiver' in e.RTCTrackEvent.prototype) && Object.defineProperty(e.RTCTrackEvent.prototype, 'transceiver', {
                get() {
                    return {
                        receiver: this.receiver
                    }
                }
            })
        }

        function H(e, t) {
            if (typeof e !== 'object' || !e.RTCPeerConnection && !e.mozRTCPeerConnection) return
            !e.RTCPeerConnection && e.mozRTCPeerConnection && (e.RTCPeerConnection = e.mozRTCPeerConnection), t.version < 53 && ['setLocalDescription', 'setRemoteDescription', 'addIceCandidate'].forEach(function(t) {
                const n = e.RTCPeerConnection.prototype[t]
                const o = {
                    [t]() {
                        return arguments[0] = new (t === 'addIceCandidate' ? e.RTCIceCandidate : e.RTCSessionDescription)(arguments[0]), n.apply(this, arguments)
                    }
                }
                e.RTCPeerConnection.prototype[t] = o[t]
            })
            const n = {
                inboundrtp: 'inbound-rtp',
                outboundrtp: 'outbound-rtp',
                candidatepair: 'candidate-pair',
                localcandidate: 'local-candidate',
                remotecandidate: 'remote-candidate'
            }
            const o = e.RTCPeerConnection.prototype.getStats
            e.RTCPeerConnection.prototype.getStats = function() {
                const [e, r, a] = arguments
                return o.apply(this, [e || null]).then(e => {
                    if (t.version < 53 && !r) {
                        try {
                            e.forEach(e => {
                                e.type = n[e.type] || e.type
                            })
                        } catch (t) {
                            if (t.name !== 'TypeError') throw t
                            e.forEach((t, o) => {
                                e.set(o, Object.assign({}, t, {
                                    type: n[t.type] || t.type
                                }))
                            })
                        }
                    }
                    return e
                }).then(r, a)
            }
        }

        function z(e) {
            if (typeof e !== 'object' || !e.RTCPeerConnection || !e.RTCRtpSender) return
            if (e.RTCRtpSender && 'getStats' in e.RTCRtpSender.prototype) return
            const t = e.RTCPeerConnection.prototype.getSenders
            t && (e.RTCPeerConnection.prototype.getSenders = function() {
                const e = t.apply(this, [])
                return e.forEach(e => e._pc = this), e
            })
            const n = e.RTCPeerConnection.prototype.addTrack
            n && (e.RTCPeerConnection.prototype.addTrack = function() {
                const e = n.apply(this, arguments)
                return e._pc = this, e
            }), e.RTCRtpSender.prototype.getStats = function() {
                return this.track ? this._pc.getStats(this.track) : Promise.resolve(new Map())
            }
        }

        function q(e) {
            if (typeof e !== 'object' || !e.RTCPeerConnection || !e.RTCRtpSender) return
            if (e.RTCRtpSender && 'getStats' in e.RTCRtpReceiver.prototype) return
            const t = e.RTCPeerConnection.prototype.getReceivers
            t && (e.RTCPeerConnection.prototype.getReceivers = function() {
                const e = t.apply(this, [])
                return e.forEach(e => e._pc = this), e
            }), k(e, 'track', e => (e.receiver._pc = e.srcElement, e)), e.RTCRtpReceiver.prototype.getStats = function() {
                return this._pc.getStats(this.track)
            }
        }

        function J(e) {
            e.RTCPeerConnection && !('removeStream' in e.RTCPeerConnection.prototype) && (e.RTCPeerConnection.prototype.removeStream = function(e) {
                P('removeStream', 'removeTrack'), this.getSenders().forEach(t => {
                    t.track && e.getTracks().includes(t.track) && this.removeTrack(t)
                })
            })
        }

        function K(e) {
            e.DataChannel && !e.RTCDataChannel && (e.RTCDataChannel = e.DataChannel)
        }

        function X(e) {
            if (typeof e !== 'object' || !e.RTCPeerConnection) return
            const t = e.RTCPeerConnection.prototype.addTransceiver
            t && (e.RTCPeerConnection.prototype.addTransceiver = function() {
                this.setParametersPromises = []
                let e = arguments[1] && arguments[1].sendEncodings
                void 0 === e && (e = []), e = [...e]
                const n = e.length > 0
                n && e.forEach(e => {
                    if ('rid' in e && !/^[a-z0-9]{0,16}$/i.test(e.rid)) throw new TypeError('Invalid RID value provided.')
                    if ('scaleResolutionDownBy' in e && !(parseFloat(e.scaleResolutionDownBy) >= 1)) throw new RangeError('scale_resolution_down_by must be >= 1.0')
                    if ('maxFramerate' in e && !(parseFloat(e.maxFramerate) >= 0)) throw new RangeError('max_framerate must be >= 0.0')
                })
                const o = t.apply(this, arguments)
                if (n) {
                    const {
                        sender: t
                    } = o; const n = t.getParameters();
                    (!('encodings' in n) || n.encodings.length === 1 && Object.keys(n.encodings[0]).length === 0) && (n.encodings = e, t.sendEncodings = e, this.setParametersPromises.push(t.setParameters(n).then(() => {
                        delete t.sendEncodings
                    }).catch(() => {
                        delete t.sendEncodings
                    })))
                }
                return o
            })
        }

        function Y(e) {
            if (typeof e !== 'object' || !e.RTCRtpSender) return
            const t = e.RTCRtpSender.prototype.getParameters
            t && (e.RTCRtpSender.prototype.getParameters = function() {
                const e = t.apply(this, arguments)
                return 'encodings' in e || (e.encodings = [].concat(this.sendEncodings || [{}])), e
            })
        }

        function $(e) {
            if (typeof e !== 'object' || !e.RTCPeerConnection) return
            const t = e.RTCPeerConnection.prototype.createOffer
            e.RTCPeerConnection.prototype.createOffer = function() {
                return this.setParametersPromises && this.setParametersPromises.length ? Promise.all(this.setParametersPromises).then(() => t.apply(this, arguments)).finally(() => {
                    this.setParametersPromises = []
                }) : t.apply(this, arguments)
            }
        }

        function Q(e) {
            if (typeof e !== 'object' || !e.RTCPeerConnection) return
            const t = e.RTCPeerConnection.prototype.createAnswer
            e.RTCPeerConnection.prototype.createAnswer = function() {
                return this.setParametersPromises && this.setParametersPromises.length ? Promise.all(this.setParametersPromises).then(() => t.apply(this, arguments)).finally(() => {
                    this.setParametersPromises = []
                }) : t.apply(this, arguments)
            }
        }

        function Z(e) {
            if (typeof e === 'object' && e.RTCPeerConnection) {
                if ('getLocalStreams' in e.RTCPeerConnection.prototype || (e.RTCPeerConnection.prototype.getLocalStreams = function() {
                    return this._localStreams || (this._localStreams = []), this._localStreams
                }), !('addStream' in e.RTCPeerConnection.prototype)) {
                    const t = e.RTCPeerConnection.prototype.addTrack
                    e.RTCPeerConnection.prototype.addStream = function(e) {
                        this._localStreams || (this._localStreams = []), this._localStreams.includes(e) || this._localStreams.push(e), e.getAudioTracks().forEach(n => t.call(this, n, e)), e.getVideoTracks().forEach(n => t.call(this, n, e))
                    }, e.RTCPeerConnection.prototype.addTrack = function(e, ...n) {
                        return n && n.forEach(e => {
                            this._localStreams ? this._localStreams.includes(e) || this._localStreams.push(e) : this._localStreams = [e]
                        }), t.apply(this, arguments)
                    }
                }
                'removeStream' in e.RTCPeerConnection.prototype || (e.RTCPeerConnection.prototype.removeStream = function(e) {
                    this._localStreams || (this._localStreams = [])
                    const t = this._localStreams.indexOf(e)
                    if (t === -1) return
                    this._localStreams.splice(t, 1)
                    const n = e.getTracks()
                    this.getSenders().forEach(e => {
                        n.includes(e.track) && this.removeTrack(e)
                    })
                })
            }
        }

        function ee(e) {
            if (typeof e === 'object' && e.RTCPeerConnection && ('getRemoteStreams' in e.RTCPeerConnection.prototype || (e.RTCPeerConnection.prototype.getRemoteStreams = function() {
                return this._remoteStreams ? this._remoteStreams : []
            }), !('onaddstream' in e.RTCPeerConnection.prototype))) {
                Object.defineProperty(e.RTCPeerConnection.prototype, 'onaddstream', {
                    get() {
                        return this._onaddstream
                    },
                    set(e) {
                        this._onaddstream && (this.removeEventListener('addstream', this._onaddstream), this.removeEventListener('track', this._onaddstreampoly)), this.addEventListener('addstream', this._onaddstream = e), this.addEventListener('track', this._onaddstreampoly = e => {
                            e.streams.forEach(e => {
                                if (this._remoteStreams || (this._remoteStreams = []), this._remoteStreams.includes(e)) return
                                this._remoteStreams.push(e)
                                const t = new Event('addstream')
                                t.stream = e, this.dispatchEvent(t)
                            })
                        })
                    }
                })
                const t = e.RTCPeerConnection.prototype.setRemoteDescription
                e.RTCPeerConnection.prototype.setRemoteDescription = function() {
                    const e = this
                    return this._onaddstreampoly || this.addEventListener('track', this._onaddstreampoly = function(t) {
                        t.streams.forEach(t => {
                            if (e._remoteStreams || (e._remoteStreams = []), e._remoteStreams.indexOf(t) >= 0) return
                            e._remoteStreams.push(t)
                            const n = new Event('addstream')
                            n.stream = t, e.dispatchEvent(n)
                        })
                    }), t.apply(e, arguments)
                }
            }
        }

        function te(e) {
            if (typeof e !== 'object' || !e.RTCPeerConnection) return
            const t = e.RTCPeerConnection.prototype
            const n = t.createOffer
            const o = t.createAnswer
            const r = t.setLocalDescription
            const a = t.setRemoteDescription
            const i = t.addIceCandidate
            t.createOffer = function(e, t) {
                const o = arguments.length >= 2 ? arguments[2] : arguments[0]
                const r = n.apply(this, [o])
                return t ? (r.then(e, t), Promise.resolve()) : r
            }, t.createAnswer = function(e, t) {
                const n = arguments.length >= 2 ? arguments[2] : arguments[0]
                const r = o.apply(this, [n])
                return t ? (r.then(e, t), Promise.resolve()) : r
            }
            let s = function(e, t, n) {
                const o = r.apply(this, [e])
                return n ? (o.then(t, n), Promise.resolve()) : o
            }
            t.setLocalDescription = s, s = function(e, t, n) {
                const o = a.apply(this, [e])
                return n ? (o.then(t, n), Promise.resolve()) : o
            }, t.setRemoteDescription = s, s = function(e, t, n) {
                const o = i.apply(this, [e])
                return n ? (o.then(t, n), Promise.resolve()) : o
            }, t.addIceCandidate = s
        }

        function ne(e) {
            const t = e && e.navigator
            if (t.mediaDevices && t.mediaDevices.getUserMedia) {
                const e = t.mediaDevices
                const n = e.getUserMedia.bind(e)
                t.mediaDevices.getUserMedia = e => n(oe(e))
            }!t.getUserMedia && t.mediaDevices && t.mediaDevices.getUserMedia && (t.getUserMedia = function(e, n, o) {
                t.mediaDevices.getUserMedia(e).then(n, o)
            })
        }

        function oe(e) {
            return e && void 0 !== e.video ? Object.assign({}, e, {
                video: _(e.video)
            }) : e
        }

        function re(e) {
            if (!e.RTCPeerConnection) return
            const t = e.RTCPeerConnection
            e.RTCPeerConnection = function(e, n) {
                if (e && e.iceServers) {
                    const t = []
                    for (let n = 0; n < e.iceServers.length; n++) {
                        let o = e.iceServers[n]
                        void 0 === o.urls && o.url ? (P('RTCIceServer.url', 'RTCIceServer.urls'), o = JSON.parse(JSON.stringify(o)), o.urls = o.url, delete o.url, t.push(o)) : t.push(e.iceServers[n])
                    }
                    e.iceServers = t
                }
                return new t(e, n)
            }, e.RTCPeerConnection.prototype = t.prototype, 'generateCertificate' in t && Object.defineProperty(e.RTCPeerConnection, 'generateCertificate', {
                get: () => t.generateCertificate
            })
        }

        function ae(e) {
            typeof e === 'object' && e.RTCTrackEvent && 'receiver' in e.RTCTrackEvent.prototype && !('transceiver' in e.RTCTrackEvent.prototype) && Object.defineProperty(e.RTCTrackEvent.prototype, 'transceiver', {
                get() {
                    return {
                        receiver: this.receiver
                    }
                }
            })
        }

        function ie(e) {
            const t = e.RTCPeerConnection.prototype.createOffer
            e.RTCPeerConnection.prototype.createOffer = function(e) {
                if (e) {
                    void 0 !== e.offerToReceiveAudio && (e.offerToReceiveAudio = !!e.offerToReceiveAudio)
                    const t = this.getTransceivers().find(e => e.receiver.track.kind === 'audio')
                    !1 === e.offerToReceiveAudio && t ? t.direction === 'sendrecv' ? t.setDirection ? t.setDirection('sendonly') : t.direction = 'sendonly' : t.direction === 'recvonly' && (t.setDirection ? t.setDirection('inactive') : t.direction = 'inactive') : !0 !== e.offerToReceiveAudio || t || this.addTransceiver('audio', {
                        direction: 'recvonly'
                    }), void 0 !== e.offerToReceiveVideo && (e.offerToReceiveVideo = !!e.offerToReceiveVideo)
                    const n = this.getTransceivers().find(e => e.receiver.track.kind === 'video')
                    !1 === e.offerToReceiveVideo && n ? n.direction === 'sendrecv' ? n.setDirection ? n.setDirection('sendonly') : n.direction = 'sendonly' : n.direction === 'recvonly' && (n.setDirection ? n.setDirection('inactive') : n.direction = 'inactive') : !0 !== e.offerToReceiveVideo || n || this.addTransceiver('video', {
                        direction: 'recvonly'
                    })
                }
                return t.apply(this, arguments)
            }
        }

        function se(e) {
            typeof e !== 'object' || e.AudioContext || (e.AudioContext = e.webkitAudioContext)
        }
        var ce = n(539)
        var le = n.n(ce)

        function ue(e) {
            if (!e.RTCIceCandidate || e.RTCIceCandidate && 'foundation' in e.RTCIceCandidate.prototype) return
            const t = e.RTCIceCandidate
            e.RTCIceCandidate = function(e) {
                if (typeof e === 'object' && e.candidate && e.candidate.indexOf('a=') === 0 && ((e = JSON.parse(JSON.stringify(e))).candidate = e.candidate.substring(2)), e.candidate && e.candidate.length) {
                    const n = new t(e)
                    const o = le().parseCandidate(e.candidate)
                    for (const e in o) {
                        e in n || Object.defineProperty(n, e, {
                            value: o[e]
                        })
                    }
                    return n.toJSON = function() {
                        return {
                            candidate: n.candidate,
                            sdpMid: n.sdpMid,
                            sdpMLineIndex: n.sdpMLineIndex,
                            usernameFragment: n.usernameFragment
                        }
                    }, n
                }
                return new t(e)
            }, e.RTCIceCandidate.prototype = t.prototype, k(e, 'icecandidate', t => (t.candidate && Object.defineProperty(t, 'candidate', {
                value: new e.RTCIceCandidate(t.candidate),
                writable: 'false'
            }), t))
        }

        function de(e) {
            !e.RTCIceCandidate || e.RTCIceCandidate && 'relayProtocol' in e.RTCIceCandidate.prototype || k(e, 'icecandidate', e => {
                if (e.candidate) {
                    const t = le().parseCandidate(e.candidate.candidate)
                    t.type === 'relay' && (e.candidate.relayProtocol = {
                        0: 'tls',
                        1: 'tcp',
                        2: 'udp'
                    }[t.priority >> 24])
                }
                return e
            })
        }

        function pe(e, t) {
            if (!e.RTCPeerConnection) return
            'sctp' in e.RTCPeerConnection.prototype || Object.defineProperty(e.RTCPeerConnection.prototype, 'sctp', {
                get() {
                    return void 0 === this._sctp ? null : this._sctp
                }
            })
            const n = e.RTCPeerConnection.prototype.setRemoteDescription
            e.RTCPeerConnection.prototype.setRemoteDescription = function() {
                if (this._sctp = null, t.browser === 'chrome' && t.version >= 76) {
                    const {
                        sdpSemantics: e
                    } = this.getConfiguration()
                    e === 'plan-b' && Object.defineProperty(this, 'sctp', {
                        get() {
                            return void 0 === this._sctp ? null : this._sctp
                        },
                        enumerable: !0,
                        configurable: !0
                    })
                }
                if (function(e) {
                    if (!e || !e.sdp) return !1
                    const t = le().splitSections(e.sdp)
                    return t.shift(), t.some(e => {
                        const t = le().parseMLine(e)
                        return t && t.kind === 'application' && t.protocol.indexOf('SCTP') !== -1
                    })
                }(arguments[0])) {
                    const e = (function(e) {
                        const t = e.sdp.match(/mozilla...THIS_IS_SDPARTA-(\d+)/)
                        if (t === null || t.length < 2) return -1
                        const n = parseInt(t[1], 10)
                        return n != n ? -1 : n
                    }(arguments[0]))
                    const n = (function(e) {
                        let n = 65536
                        return t.browser === 'firefox' && (n = t.version < 57 ? e === -1 ? 16384 : 2147483637 : t.version < 60 ? t.version === 57 ? 65535 : 65536 : 2147483637), n
                    }(e))
                    const o = (function(e, n) {
                        let o = 65536
                        t.browser === 'firefox' && t.version === 57 && (o = 65535)
                        const r = le().matchPrefix(e.sdp, 'a=max-message-size:')
                        return r.length > 0 ? o = parseInt(r[0].substring(19), 10) : t.browser === 'firefox' && n !== -1 && (o = 2147483637), o
                    }(arguments[0], e))
                    let r
                    r = n === 0 && o === 0 ? Number.POSITIVE_INFINITY : n === 0 || o === 0 ? Math.max(n, o) : Math.min(n, o)
                    const a = {}
                    Object.defineProperty(a, 'maxMessageSize', {
                        get: () => r
                    }), this._sctp = a
                }
                return n.apply(this, arguments)
            }
        }

        function he(e) {
            if (!e.RTCPeerConnection || !('createDataChannel' in e.RTCPeerConnection.prototype)) return

            function t(e, t) {
                const n = e.send
                e.send = function() {
                    const o = arguments[0]
                    const r = o.length || o.size || o.byteLength
                    if (e.readyState === 'open' && t.sctp && r > t.sctp.maxMessageSize) throw new TypeError('Message too large (can send a maximum of ' + t.sctp.maxMessageSize + ' bytes)')
                    return n.apply(e, arguments)
                }
            }
            const n = e.RTCPeerConnection.prototype.createDataChannel
            e.RTCPeerConnection.prototype.createDataChannel = function() {
                const e = n.apply(this, arguments)
                return t(e, this), e
            }, k(e, 'datachannel', e => (t(e.channel, e.target), e))
        }

        function fe(e) {
            if (!e.RTCPeerConnection || 'connectionState' in e.RTCPeerConnection.prototype) return
            const t = e.RTCPeerConnection.prototype
            Object.defineProperty(t, 'connectionState', {
                get() {
                    return {
                        completed: 'connected',
                        checking: 'connecting'
                    }[this.iceConnectionState] || this.iceConnectionState
                },
                enumerable: !0,
                configurable: !0
            }), Object.defineProperty(t, 'onconnectionstatechange', {
                get() {
                    return this._onconnectionstatechange || null
                },
                set(e) {
                    this._onconnectionstatechange && (this.removeEventListener('connectionstatechange', this._onconnectionstatechange), delete this._onconnectionstatechange), e && this.addEventListener('connectionstatechange', this._onconnectionstatechange = e)
                },
                enumerable: !0,
                configurable: !0
            }), ['setLocalDescription', 'setRemoteDescription'].forEach(e => {
                const n = t[e]
                t[e] = function() {
                    return this._connectionstatechangepoly || (this._connectionstatechangepoly = e => {
                        const t = e.target
                        if (t._lastConnectionState !== t.connectionState) {
                            t._lastConnectionState = t.connectionState
                            const n = new Event('connectionstatechange', e)
                            t.dispatchEvent(n)
                        }
                        return e
                    }, this.addEventListener('iceconnectionstatechange', this._connectionstatechangepoly)), n.apply(this, arguments)
                }
            })
        }

        function me(e, t) {
            if (!e.RTCPeerConnection) return
            if (t.browser === 'chrome' && t.version >= 71) return
            if (t.browser === 'safari' && t.version >= 605) return
            const n = e.RTCPeerConnection.prototype.setRemoteDescription
            e.RTCPeerConnection.prototype.setRemoteDescription = function(t) {
                if (t && t.sdp && t.sdp.indexOf('\na=extmap-allow-mixed') !== -1) {
                    const n = t.sdp.split('\n').filter(e => e.trim() !== 'a=extmap-allow-mixed').join('\n')
                    e.RTCSessionDescription && t instanceof e.RTCSessionDescription ? arguments[0] = new e.RTCSessionDescription({
                        type: t.type,
                        sdp: n
                    }) : t.sdp = n
                }
                return n.apply(this, arguments)
            }
        }

        function ve(e, t) {
            if (!e.RTCPeerConnection || !e.RTCPeerConnection.prototype) return
            const n = e.RTCPeerConnection.prototype.addIceCandidate
            n && n.length !== 0 && (e.RTCPeerConnection.prototype.addIceCandidate = function() {
                return arguments[0] ? (t.browser === 'chrome' && t.version < 78 || t.browser === 'firefox' && t.version < 68 || t.browser === 'safari') && arguments[0] && arguments[0].candidate === '' ? Promise.resolve() : n.apply(this, arguments) : (arguments[1] && arguments[1].apply(null), Promise.resolve())
            })
        }

        function ge(e, t) {
            if (!e.RTCPeerConnection || !e.RTCPeerConnection.prototype) return
            const n = e.RTCPeerConnection.prototype.setLocalDescription
            n && n.length !== 0 && (e.RTCPeerConnection.prototype.setLocalDescription = function() {
                let e = arguments[0] || {}
                if (typeof e !== 'object' || e.type && e.sdp) return n.apply(this, arguments)
                if (e = {
                    type: e.type,
                    sdp: e.sdp
                }, !e.type) {
                    switch (this.signalingState) {
                        case 'stable':
                        case 'have-local-offer':
                        case 'have-remote-pranswer':
                            e.type = 'offer'
                            break
                        default:
                            e.type = 'answer'
                    }
                }
                return e.sdp || e.type !== 'offer' && e.type !== 'answer' ? n.apply(this, [e]) : (e.type === 'offer' ? this.createOffer : this.createAnswer).apply(this).then(e => n.apply(this, [e]))
            })
        }

        function ye(e) {
            if (void 0 === e) throw new ReferenceError("this hasn't been initialised - super() hasn't been called")
            return e
        }

        function be(e, t) {
            return be = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(e, t) {
                return e.__proto__ = t, e
            }, be(e, t)
        }

        function ke(e) {
            return ke = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(e) {
                return e.__proto__ || Object.getPrototypeOf(e)
            }, ke(e)
        }

        function Se() {
            return Se = typeof Reflect !== 'undefined' && Reflect.get ? Reflect.get.bind() : function(e, t, n) {
                var o = (function(e, t) {
                    for (; !Object.prototype.hasOwnProperty.call(e, t) && (e = ke(e)) !== null;);
                    return e
                }(e, t))
                if (o) {
                    var r = Object.getOwnPropertyDescriptor(o, t)
                    return r.get ? r.get.call(arguments.length < 3 ? e : n) : r.value
                }
            }, Se.apply(this, arguments)
        }!(function({
            window: n
        } = {}, o = {
            shimChrome: !0,
            shimFirefox: !0,
            shimSafari: !0
        }) {
            const i = w
            const s = (function(e) {
                const t = {
                    browser: null,
                    version: null
                }
                if (void 0 === e || !e.navigator) return t.browser = 'Not a browser.', t
                const {
                    navigator: n
                } = e
                if (n.mozGetUserMedia) t.browser = 'firefox', t.version = b(n.userAgent, /Firefox\/(\d+)\./, 1)
                else if (n.webkitGetUserMedia || !1 === e.isSecureContext && e.webkitRTCPeerConnection) t.browser = 'chrome', t.version = b(n.userAgent, /Chrom(e|ium)\/(\d+)\./, 2)
                else {
                    if (!e.RTCPeerConnection || !n.userAgent.match(/AppleWebKit\/(\d+)\./)) return t.browser = 'Not a supported browser.', t
                    t.browser = 'safari', t.version = b(n.userAgent, /AppleWebKit\/(\d+)\./, 1), t.supportsUnifiedPlan = e.RTCRtpTransceiver && 'currentDirection' in e.RTCRtpTransceiver.prototype
                }
                return t
            }(n))
            const c = {
                browserDetails: s,
                commonShim: a,
                extractVersion: b,
                disableLog: S,
                disableWarnings: C,
                sdp: ce
            }
            switch (s.browser) {
                case 'chrome':
                    if (!e || !U || !o.shimChrome) return i('Chrome shim is not included in this adapter release.'), c
                    if (s.version === null) return i('Chrome shim can not determine version, not shimming.'), c
                    console.log(3566)
                    i('adapter.js shimming chrome.'), c.browserShim = e, ve(n, s), ge(n), I(n, s), M(n), U(n, s), O(n), N(n, s), L(n), V(n), j(n), F(n, s), ue(n), de(n), fe(n), pe(n, s), he(n), me(n, s)
                    break
                case 'firefox':
                    if (!t || !H || !o.shimFirefox) return i('Firefox shim is not included in this adapter release.'), c
                    i('adapter.js shimming firefox.'), c.browserShim = t, ve(n, s), ge(n), B(n, s), H(n, s), W(n), J(n), z(n), q(n), K(n), X(n), Y(n), $(n), Q(n), ue(n), fe(n), pe(n, s), he(n)
                    break
                case 'safari':
                    if (!r || !o.shimSafari) return i('Safari shim is not included in this adapter release.'), c
                    i('adapter.js shimming safari.'), c.browserShim = r, ve(n, s), ge(n), re(n), ie(n), te(n), Z(n), ee(n), ae(n), ne(n), se(n), ue(n), de(n), pe(n, s), he(n), me(n, s)
                    break
                default:
                    i('Unsupported browser!')
            }
        }({
            window: typeof window === 'undefined' ? void 0 : window
        })), n(666)
        var Ce = (function() {
            function e() {
                p(this, e), this.hash = {}, this.array = []
            }
            return f(e, [{
                key: 'reorder',
                value: function(e) {
                    for (var t = e, n = this.hash, o = {}, r = t.length, a = 0; a < r; a++) {
                        var i = t[a]
                        n[i] && (o[i] = n[i], delete n[i])
                    }
                    n = void 0
                }
            }, {
                key: 'clear',
                value: function() {
                    this.hash = void 0, this.array = void 0, this.hash = {}, this.array = []
                }
            }, {
                key: 'add',
                value: function(e, t, n, o) {
                    var r = !1
                    if (!this.hash[e]) {
                        if (void 0 === n || n < 0 || n >= this.array.length) this.array.push(e)
                        else {
                            for (var a = 0, i = [], s = this.array.length, c = 0; c < s; c++) a++ === n && i.push(e), i.push(this.array[c])
                            this.array = void 0, this.array = i, i = void 0, r = !0
                        }
                    } return this.hash[e] = t, r
                }
            }, {
                key: 'del',
                value: function(e) {
                    var t = !1
                    return this.hash[e] ? (this.array = (function(e, t) {
                        for (var n = [], o = e.length, r = 0; r < o; r++) e[r] !== t && n.push(e[r])
                        return n
                    }(this.array, e)), delete this.hash[e], t = !0) : console.error("can't del nonexistant key " + e), t
                }
            }, {
                key: 'get',
                value: function(e) {
                    return this.hash[e]
                }
            }, {
                key: 'order',
                value: function() {
                    return this.array
                }
            }, {
                key: 'hash',
                value: function() {
                    return this.hash
                }
            }, {
                key: 'indexOf',
                value: function(e) {
                    for (var t = this.array.length, n = 0; n < t; n++) { if (this.array[n] === e) return n }
                }
            }, {
                key: 'arrayLen',
                value: function() {
                    return this.array.length
                }
            }, {
                key: 'asArray',
                value: function() {
                    for (var e = [], t = this.array.length, n = 0; n < t; n++) {
                        var o = this.array[n]
                        e.push(this.hash[o])
                    }
                    return e
                }
            }, {
                key: 'asArray2',
                value: function() {
                    for (var e = [], t = this.array.length, n = 0; n < t; n++) {
                        var o = this.array[n]
                        e.push([o, this.hash[o]])
                    }
                    return e
                }
            }, {
                key: 'each',
                value: function(e) {
                    for (var t = this.array.length, n = 0; n < t; n++) e(this.array[n], this.hash[this.array[n]])
                }
            }, {
                key: 'dump',
                value: function(e) {
                    var t = ''
                    return this.each(function(n, o) {
                        t += 'name: ' + n + 'val: ' + JSON.stringify(o) + (e ? '<br>' : '\n')
                    }), t
                }
            }]), e
        }())
        var we = (function(e) {
            !(function(e, t) {
                if (typeof t !== 'function' && t !== null) throw new TypeError('Super expression must either be null or a function')
                e.prototype = Object.create(t && t.prototype, {
                    constructor: {
                        value: e,
                        writable: !0,
                        configurable: !0
                    }
                }), Object.defineProperty(e, 'prototype', {
                    writable: !1
                }), t && be(e, t)
            }(r, e))
            var t; var n; var o = (t = r, n = (function() {
                if (typeof Reflect === 'undefined' || !Reflect.construct) return !1
                if (Reflect.construct.sham) return !1
                if (typeof Proxy === 'function') return !0
                try {
                    return Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {})), !0
                } catch (e) {
                    return !1
                }
            }()), function() {
                var e; var o = ke(t)
                if (n) {
                    var r = ke(this).constructor
                    e = Reflect.construct(o, arguments, r)
                } else e = o.apply(this, arguments)
                return (function(e, t) {
                    if (t && (c(t) === 'object' || typeof t === 'function')) return t
                    if (void 0 !== t) throw new TypeError('Derived constructors may only return object or undefined')
                    return ye(e)
                }(this, e))
            })

            function r(e, t, n, a) {
                var i, s, c, l, u
                return p(this, r), (u = o.call(this)).verto = e, u.lastSerno = 0, u.binding = null, u.user_obj = a.userObj, u.config = a, u.local = !1, u._add = Se((i = ye(u), ke(r.prototype)), 'add', i), u._del = Se((s = ye(u), ke(r.prototype)), 'del', s), u._reorder = Se((c = ye(u), ke(r.prototype)), 'reorder', c), u._clear = Se((l = ye(u), ke(r.prototype)), 'clear', l), u.context = t, u.name = n, u.errs = 0, u.onChange = a.onChange, u.confInfo = {}, console.log('VertoLiveArray init .... name=' + n), t && (u.binding = e.subscribe(t, {
                    handler: u.eventHandler.bind(ye(u)),
                    userData: ye(u),
                    subParams: a.subParams
                })), u.bootstrap(a), u
            }
            return f(r, [{
                key: 'broadcast',
                value: function(e, t) {
                    console.log('broadcast', t), this.verto.broadcast(e, t)
                }
            }, {
                key: 'clear',
                value: function() {
                    this._clear(), this.lastSerno = 0, this.onChange && this.onChange(this, {
                        action: 'clear'
                    })
                }
            }, {
                key: 'checkSerno',
                value: function(e) {
                    return !0
                }
            }, {
                key: 'reorder',
                value: function(e, t) {
                    this.checkSerno(e) && (this._reorder(t), this.onChange && this.onChange(this, {
                        serno: e,
                        action: 'reorder'
                    }))
                }
            }, {
                key: 'init',
                value: function(e, t, n, o) {
                    if (n == null && (n = e), this.checkSerno(e)) {
                        var r = this
                        r.onChange && r.onChange(r, {
                            serno: e,
                            action: 'init',
                            index: o,
                            key: n,
                            data: t
                        })
                    }
                }
            }, {
                key: 'bootObj',
                value: function(e, t, n) {
                    if (this.checkSerno(e)) {
                        for (var o in this.clear(), t) this._add(t[o][0], t[o][1])
                        this.confInfo = n, this.onChange && this.onChange(this, {
                            serno: e,
                            action: 'bootObj',
                            data: t,
                            redraw: !0,
                            confInfo: n
                        })
                    }
                }
            }, {
                key: 'add',
                value: function(e, t, n, o, r) {
                    if (n == null && (n = e), this.checkSerno(e)) {
                        var a = this._add(n, t, o)
                        this.confInfo = r, this.onChange && this.onChange(this, {
                            serno: e,
                            action: 'add',
                            index: o,
                            key: n,
                            data: t,
                            redraw: a,
                            confInfo: r
                        })
                    }
                }
            }, {
                key: 'modify',
                value: function(e, t, n, o) {
                    n == null && (n = e), this.checkSerno(e) && (this._add(n, t, o), this.onChange && this.onChange(this, {
                        serno: e,
                        action: 'modify',
                        key: n,
                        data: t,
                        index: o
                    }))
                }
            }, {
                key: 'del',
                value: function(e, t, n, o) {
                    if (t == null && (t = e), this.checkSerno(e)) {
                        (n === null || n < 0 || void 0 === n) && (n = this.indexOf(t))
                        var r = this.hash[t]
                        this._del(t) && this.onChange && (this.confInfo = o, this.onChange(this, {
                            serno: e,
                            action: 'del',
                            key: t,
                            index: n,
                            data: r,
                            confInfo: o
                        }))
                    }
                }
            }, {
                key: 'eventHandler',
                value: function(e, t, n) {
                    var o = t.data
                    if (o.name === n.name) {
                        switch (o.action) {
                            case 'init':
                                this.init(o.wireSerno, o.data, o.hashKey, o.arrIndex)
                                break
                            case 'bootObj':
                                this.bootObj(o.wireSerno, o.data, o.confInfo)
                                break
                            case 'add':
                                this.add(o.wireSerno, o.data, o.hashKey, o.arrIndex, o.confInfo)
                                break
                            case 'modify':
                                o.arrIndex || o.hashKey ? this.modify(o.wireSerno, o.data, o.hashKey, o.arrIndex) : console.error('Invalid Packet', o)
                                break
                            case 'del':
                                o.arrIndex || o.hashKey ? this.del(o.wireSerno, o.hashKey, o.arrIndex, o.confInfo) : console.error('Invalid Packet', o)
                                break
                            case 'clear':
                                this.clear()
                                break
                            case 'reorder':
                                this.reorder(o.wireSerno, o.order)
                                break
                            default:
                                this.checkSerno(o.wireSerno) && this.onChange && this.onChange(this, {
                                    serno: o.wireSerno,
                                    action: o.action,
                                    data: o.data
                                })
                        }
                    }
                }
            }, {
                key: 'destroy',
                value: function() {
                    this._clear(), this.verto.unsubscribe(this.binding)
                }
            }, {
                key: 'sendCommand',
                value: function(e, t) {
                    var n = this
                    n.broadcast(n.context, {
                        liveArray: {
                            command: e,
                            context: n.context,
                            name: n.name,
                            obj: t
                        }
                    })
                }
            }, {
                key: 'bootstrap',
                value: function(e) {
                    this.sendCommand('bootstrap', e)
                }
            }, {
                key: 'changepage',
                value: function(e) {
                    var t = this
                    var n = t
                    n.clear(), n.broadcast(n.context, {
                        liveArray: {
                            command: 'changepage',
                            context: t.context,
                            name: t.name,
                            obj: e
                        }
                    })
                }
            }, {
                key: 'heartbeat',
                value: function(e) {
                    var t = this
                    t.broadcast(t.context, {
                        liveArray: {
                            command: 'heartbeat',
                            context: t.context,
                            name: t.name,
                            obj: e
                        }
                    }), t.hb_pid = setTimeout(function() {
                        t.heartbeat.call(t, e)
                    }, 3e4)
                }
            }]), r
        }(Ce))
        const Pe = we
        var Te = 0
        var _e = (function() {
            function e(t, n) {
                p(this, e), this.params = Object.assign({
                    dialog: null,
                    hasVid: !1,
                    laData: null,
                    onBroadcast: null,
                    onLaChange: null,
                    onLaRow: null
                }, n), this.verto = t, this.serno = Te++, this.ref = 1, this.canvasCount = this.params.laData.canvasCount
                var o = this
                var r = this.params.laData
                if (this.liveArray = new Pe(t, r.laChannel, r.laName, {
                    onChange: typeof o.params.onLaChange === 'function' ? o.params.onLaChange : null
                }), typeof o.params.onInfo === 'function' && (t.subscribe(this.params.laData.infoChannel, {
                    handler: o.params.onInfo
                }), this.params.laData.onInfo = o.params.onInfo), typeof o.params.onChat === 'function' && (t.subscribe(this.params.laData.chatChannel, {
                    handler: o.params.onChat
                }), this.params.laData.onChat = o.params.onChat), typeof o.params.onXUIEvent === 'function') {
                    var a = this.params.laData.infoChannel.replace(/^conference-info/, 'conference-xui')
                    t.subscribe(a, {
                        handler: o.params.onXUIEvent
                    }), this.params.laData.onXUI = o.params.onXUIEvent
                }
                this.params.laData.role === 'moderator' && (t.subscribe(this.params.laData.modChannel, {
                    handler: function(e, n) {
                        o.params.onBroadcast && o.params.onBroadcast(t, o, n.data), n.data['conf-command']
                    }
                }), this.params.hasVid && this.modCommand('list-videoLayouts', null, null))
            }
            return f(e, [{
                key: 'addRef',
                value: function() {
                    this.ref += 1
                }
            }, {
                key: 'laData',
                get: function() {
                    return this.params.laData
                }
            }, {
                key: 'modCommand',
                value: function(e, t, n) {
                    this.verto.call('verto.broadcast', {
                        eventChannel: this.params.laData.modChannel,
                        data: {
                            application: 'conf-control',
                            command: e,
                            id: t,
                            value: n
                        }
                    })
                }
            }, {
                key: 'modCommand2',
                value: function(e, t, n, o) {
                    t.application = 'conf-control', t.command = e, this.verto.call('verto.broadcast', {
                        eventChannel: this.params.laData.modChannel,
                        data: t
                    }, n, o)
                }
            }, {
                key: 'sendChat',
                value: function(e, t) {
                    this.verto.call('verto.broadcast', {
                        eventChannel: this.params.laData.chatChannel,
                        data: {
                            action: 'send',
                            message: e,
                            type: t
                        }
                    })
                }
            }, {
                key: 'destroy',
                value: function() {
                    if (arguments.length > 0 && void 0 !== arguments[0] && arguments[0]) this.ref = 0
                    else if (this.ref -= 1, this.ref > 0) return console.log('still have reference'), !1
                    if (console.trace('confman destroy!'), this.destroyed = !0, this.params.laData.onChat && (this.verto.unsubscribe(this.params.laData.chatChannel), this.params.laData.onChat = null), this.params.laData.onInfo && (this.verto.unsubscribe(this.params.laData.infoChannel), this.params.laData.onInfo = null), this.params.laData.onXUI) {
                        var e = this.params.laData.infoChannel.replace(/^conference-info/, 'conference-xui')
                        this.verto.unsubscribe(e), this.params.laData.onXUI = null
                    }
                    return this.params.laData.role === 'moderator' && this.verto.unsubscribe(this.params.laData.modChannel), this.liveArray && this.liveArray.destroy(), !0
                }
            }, {
                key: 'listVideoLayouts',
                value: function() {
                    this.modCommand('list-videoLayouts', null, null)
                }
            }, {
                key: 'canvasInfo',
                value: function(e) {
                    var t = {}
                    e && (t.memberID = e), this.modCommand2('canvasInfo', t)
                }
            }, {
                key: 'play',
                value: function(e) {
                    this.modCommand('play', null, e)
                }
            }, {
                key: 'stop',
                value: function() {
                    this.modCommand('stop', null, 'all')
                }
            }, {
                key: 'deaf',
                value: function(e) {
                    this.modCommand('deaf', parseInt(e))
                }
            }, {
                key: 'undeaf',
                value: function(e) {
                    this.modCommand('undeaf', parseInt(e))
                }
            }, {
                key: 'record',
                value: function(e) {
                    this.modCommand('recording', null, ['start', e])
                }
            }, {
                key: 'stopRecord',
                value: function() {
                    this.modCommand('recording', null, ['stop', 'all'])
                }
            }, {
                key: 'snapshot',
                value: function(e) {
                    if (!this.params.hasVid) throw new Error('Conference has no video')
                    this.modCommand('vid-write-png', null, e)
                }
            }, {
                key: 'setVideoLayout',
                value: function(e, t) {
                    if (!this.params.hasVid) throw new Error('Conference has no video')
                    t ? this.modCommand('vid-layout', null, [e, t]) : this.modCommand('vid-layout', null, e)
                }
            }, {
                key: 'kick',
                value: function(e) {
                    this.modCommand('kick', parseInt(e))
                }
            }, {
                key: 'flip',
                value: function(e) {
                    this.modCommand('vid-flip', parseInt(e))
                }
            }, {
                key: 'muteAll',
                value: function() {
                    this.modCommand('mute', 'all')
                }
            }, {
                key: 'muteMic',
                value: function(e) {
                    this.modCommand('tmute', parseInt(e))
                }
            }, {
                key: 'muteVideo',
                value: function(e) {
                    if (!this.params.hasVid) throw new Error('Conference has no video')
                    this.modCommand('tvmute', parseInt(e))
                }
            }, {
                key: 'presenter',
                value: function(e) {
                    if (!this.params.hasVid) throw new Error('Conference has no video')
                    this.modCommand('vid-res-id', parseInt(e), 'presenter')
                }
            }, {
                key: 'videoFloor',
                value: function(e) {
                    if (!this.params.hasVid) throw new Error('Conference has no video')
                    this.modCommand('vid-floor', parseInt(e), 'force')
                }
            }, {
                key: 'banner',
                value: function(e, t) {
                    if (!this.params.hasVid) throw new Error('Conference has no video')
                    this.modCommand('vid-banner', parseInt(e), escape(t))
                }
            }, {
                key: 'volumeDown',
                value: function(e) {
                    this.modCommand('volume_out', parseInt(e), 'down')
                }
            }, {
                key: 'volumeUp',
                value: function(e) {
                    this.modCommand('volume_out', parseInt(e), 'up')
                }
            }, {
                key: 'gainDown',
                value: function(e) {
                    this.modCommand('volume_in', parseInt(e), 'down')
                }
            }, {
                key: 'gainUp',
                value: function(e) {
                    this.modCommand('volume_in', parseInt(e), 'up')
                }
            }, {
                key: 'transfer',
                value: function(e, t) {
                    this.modCommand('transfer', parseInt(e), t)
                }
            }, {
                key: 'lock',
                value: function() {
                    this.modCommand('lock')
                }
            }, {
                key: 'unlock',
                value: function() {
                    this.modCommand('unlock')
                }
            }, {
                key: 'setReservation',
                value: function(e, t) {
                    this.modCommand('vid-res-id', parseInt(e), t)
                }
            }, {
                key: 'setLayer',
                value: function(e, t) {
                    this.modCommand('vid-layer', parseInt(e), t)
                }
            }, {
                key: 'info',
                value: function(e, t) {
                    var n = {}
                    n.conferenceName = this.params.laData.infoChannel.substr('confernece-info.'.length).split('@').shift(), n.conferenceModChannel = this.params.laData.modChannel, this.execute('conferenceInfo', n, e, t)
                }
            }, {
                key: 'recording',
                value: function(e, t, n) {
                    this.execute2('recording', {
                        action: e
                    }, t, n)
                }
            }, {
                key: 'execute',
                value: function(e, t, n, o) {
                    t || (t = {}), t.conferenceName = this.params.laData.infoChannel.substr('confernece-info.'.length).split('@').shift(), t.conferenceModChannel = this.params.laData.modChannel, this.verto.sendMethod('jsapi', {
                        command: e,
                        data: t
                    }, n, o)
                }
            }, {
                key: 'execute2',
                value: function(e, t, n, o) {
                    t || (t = {}), t.conferenceName = this.params.laData.infoChannel.substr('confernece-info.'.length).split('@').shift(), t.conferenceModChannel = this.params.laData.modChannel, this.verto.sendMethod('jsapi', {
                        command: 'lua',
                        data: {
                            method: 'conference',
                            func: e,
                            data: t
                        }
                    }, n, o)
                }
            }]), e
        }())
        const De = _e
        var Re = 0
        var xe = (function() {
            function e(t, n) {
                p(this, e), this.params = Object.assign({
                    dialog: null,
                    hasVid: !1,
                    laData: null,
                    onBroadcast: null,
                    onLaChange: null,
                    onLaRow: null,
                    loopInterval: 10
                }, n), this.verto = t, this.serno = Re++, this.ref = 1, this.canvasCount = this.params.laData.canvasCount
                var o = this
                var r = this.params.laData
                if (this.liveArray = new Pe(t, r.laChannel, r.laName, {
                    onChange: typeof o.params.onLaChange === 'function' ? o.params.onLaChange : null
                }), typeof o.params.onInfo === 'function' && (t.subscribe(this.params.laData.infoChannel, {
                    handler: o.params.onInfo
                }), this.params.laData.onInfo = o.params.onInfo), typeof o.params.onChat === 'function' && (t.subscribe(this.params.laData.chatChannel, {
                    handler: o.params.onChat
                }), this.params.laData.onChat = o.params.onChat), typeof o.params.onXUIEvent === 'function') {
                    var a = this.params.laData.infoChannel.replace(/^conference-info/, 'conference-xui')
                    t.subscribe(a, {
                        handler: o.params.onXUIEvent
                    }), this.params.laData.onXUI = o.params.onXUIEvent
                }
                this.params.laData.role === 'moderator' && (t.subscribe(this.params.laData.modChannel, {
                    handler: function(e, n) {
                        o.params.onBroadcast && o.params.onBroadcast(t, o, n.data)
                    }
                }), this.params.hasVid && this.modCommand('list-videoLayouts', null, null, null))
            }
            return f(e, [{
                key: 'addRef',
                value: function() {
                    this.ref += 1
                }
            }, {
                key: 'laData',
                get: function() {
                    return this.params.laData
                }
            }, {
                key: 'modCommand',
                value: function(e, t, n, o) {
                    var r; var a; var i = (r = this.params) === null || void 0 === r || (a = r.laData) === null || void 0 === a ? void 0 : a.laName
                    this.verto.notify('verto.broadcast', {
                        eventChannel: this.params.laData.modChannel,
                        data: {
                            application: 'conf-control',
                            command: e,
                            nodeUUID: t,
                            id: n,
                            value: o,
                            conferenceName: i
                        }
                    })
                }
            }, {
                key: 'modCommand2',
                value: function(e, t) {
                    t.application = 'conf-control', t.command = e, this.verto.notify('verto.broadcast', {
                        eventChannel: this.params.laData.modChannel,
                        data: t
                    })
                }
            }, {
                key: 'sendChat',
                value: function(e, t) {
                    this.verto.call('verto.broadcast', {
                        eventChannel: this.params.laData.chatChannel,
                        data: {
                            action: 'send',
                            message: e,
                            type: t
                        }
                    })
                }
            }, {
                key: 'destroy',
                value: function() {
                    if (arguments.length > 0 && void 0 !== arguments[0] && arguments[0]) this.ref = 0
                    else if (this.ref -= 1, this.ref > 0) return console.log('still have reference'), !1
                    if (console.trace('confman destroy!'), this.destroyed = !0, this.params.laData.onChat && (this.verto.unsubscribe(this.params.laData.chatChannel), this.params.laData.onChat = null), this.params.laData.onInfo && (this.verto.unsubscribe(this.params.laData.infoChannel), this.params.laData.onInfo = null), this.params.laData.onXUI) {
                        var e = this.params.laData.infoChannel.replace(/^conference-info/, 'conference-xui')
                        this.verto.unsubscribe(e), this.params.laData.onXUI = null
                    }
                    return this.params.laData.role === 'moderator' && this.verto.unsubscribe(this.params.laData.modChannel), this.liveArray && this.liveArray.destroy(), !0
                }
            }, {
                key: 'listVideoLayouts',
                value: function() {
                    this.modCommand('list-videoLayouts', null, null, null)
                }
            }, {
                key: 'canvasInfo',
                value: function(e) {
                    var t = {}
                    e && (t.memberID = e), this.modCommand2('canvasInfo', t)
                }
            }, {
                key: 'play',
                value: function(e) {
                    this.modCommand('play', null, null, e)
                }
            }, {
                key: 'stop',
                value: function() {
                    this.modCommand('stop', null, null, 'all')
                }
            }, {
                key: 'deaf',
                value: function(e) {
                    this.modCommand('deaf', e.nodeUUID, e.memberID)
                }
            }, {
                key: 'undeaf',
                value: function(e) {
                    this.modCommand('undeaf', e.nodeUUID, e.memberID)
                }
            }, {
                key: 'record',
                value: function(e) {
                    this.modCommand('recording', null, null, ['start', e])
                }
            }, {
                key: 'stopRecord',
                value: function() {
                    this.modCommand('recording', null, null, ['stop', 'all'])
                }
            }, {
                key: 'snapshot',
                value: function(e) {
                    if (!this.params.hasVid) throw new Error('Conference has no video')
                    this.modCommand('vid-write-png', null, null, e)
                }
            }, {
                key: 'setVideoLayout',
                value: function(e, t) {
                    if (!this.params.hasVid) throw new Error('Conference has no video')
                    t ? this.modCommand('vid-layout', null, null, [e, t]) : this.modCommand('vid-layout', null, null, e)
                }
            }, {
                key: 'kick',
                value: function(e) {
                    this.modCommand('kick', e.nodeUUID, e.memberID)
                }
            }, {
                key: 'flip',
                value: function(e) {
                    this.modCommand('vid-flip', e.nodeUUID, e.memberID)
                }
            }, {
                key: 'muteAll',
                value: function() {
                    this.modCommand('mute', null, 'all')
                }
            }, {
                key: 'muteMic',
                value: function(e) {
                    this.modCommand('tmute', e.nodeUUID, e.memberID)
                }
            }, {
                key: 'muteVideo',
                value: function(e) {
                    if (!this.params.hasVid) throw new Error('Conference has no video')
                    this.modCommand('tvmute', e.nodeUUID, e.memberID)
                }
            }, {
                key: 'pushMainVenue',
                value: function(e, t, n) {
                    var o, r
                    console.log(e)
                    var a = (o = this.params) === null || void 0 === o || (r = o.laData) === null || void 0 === r ? void 0 : r.laName
                    this.modCommand2('push-main', {
                        conferenceName: a,
                        nodeUUID: e,
                        id: t,
                        stream: n
                    })
                }
            }, {
                key: 'pushAllGroupAutoLoop',
                value: function(e, t, n, o, r) {
                    var a; var i; var s = (a = this.params) === null || void 0 === a || (i = a.laData) === null || void 0 === i ? void 0 : i.laName
                    this.modCommand2(e, {
                        conferenceName: s,
                        command: e,
                        nodeUUID: t,
                        layout: n,
                        id: o,
                        groupIDs: r,
                        interval: this.params.loopInterval
                    })
                }
            }, {
                key: 'stopLoop',
                value: function() {
                    var e; var t; var n = (e = this.params) === null || void 0 === e || (t = e.laData) === null || void 0 === t ? void 0 : t.laName
                    this.modCommand2('stop-group-auto-loop', {
                        conferenceName: n
                    })
                }
            }, {
                key: 'pushGroupAutoLoop',
                value: function(e, t, n, o, r, a) {
                    var i; var s; var c = (i = this.params) === null || void 0 === i || (s = i.laData) === null || void 0 === s ? void 0 : s.laName
                    this.modCommand2(e, {
                        conferenceName: c,
                        id: o,
                        nodeUUID: t,
                        layout: n,
                        groupID: r,
                        interval: this.params.loopInterval
                    })
                }
            }, {
                key: 'pushSubCanvas',
                value: function(e, t, n, o) {
                    var r; var a; var i = (r = this.params) === null || void 0 === r || (a = r.laData) === null || void 0 === a ? void 0 : a.laName
                    this.modCommand2('push-subcanvas', {
                        conferenceName: i,
                        nodeUUID: e,
                        layout: t,
                        id: n,
                        members: o
                    })
                }
            }, {
                key: 'pushMainSubCanvas',
                value: function(e, t, n, o) {
                    var r; var a; var i = (r = this.params) === null || void 0 === r || (a = r.laData) === null || void 0 === a ? void 0 : a.laName
                    this.modCommand2('push-mainsubcanvas', {
                        conferenceName: i,
                        nodeUUID: e,
                        layout: t,
                        id: n,
                        members: o
                    })
                }
            }, {
                key: 'pushWhole',
                value: function(e, t, n, o) {
                    var r; var a; var i = (r = this.params) === null || void 0 === r || (a = r.laData) === null || void 0 === a ? void 0 : a.laName
                    this.modCommand2('push-whole', {
                        conferenceName: i,
                        nodeUUID: e,
                        layout: t,
                        id: n,
                        members: o
                    })
                }
            }, {
                key: 'pushNextGroupSwitch',
                value: function(e, t, n, o) {
                    var r; var a; var i = (r = this.params) === null || void 0 === r || (a = r.laData) === null || void 0 === a ? void 0 : a.laName
                    this.modCommand2('push-next-group-switch', {
                        conferenceName: i,
                        nodeUUID: e,
                        layout: t,
                        groupID: n,
                        members: o
                    })
                }
            }, {
                key: 'makeCall',
                value: function(e, t, n) {
                    var o; var r; var a = (o = this.params) === null || void 0 === o || (r = o.laData) === null || void 0 === r ? void 0 : r.laName
                    this.modCommand2('make-call', {
                        conferenceName: a,
                        dest: e,
                        groupID: t,
                        uuid: n
                    })
                }
            }, {
                key: 'endConf',
                value: function() {
                    var e; var t; var n = (e = this.params) === null || void 0 === e || (t = e.laData) === null || void 0 === t ? void 0 : t.laName
                    this.modCommand2('end', {
                        conferenceName: n
                    })
                }
            }, {
                key: 'getConferenceMember',
                value: function(e) {
                    var t; var n; var o = (t = this.params) === null || void 0 === t || (n = t.laData) === null || void 0 === n ? void 0 : n.laName
                    this.verto.call('verto.broadcast', {
                        eventChannel: this.params.laData.laChannel,
                        data: {
                            liveArray: {
                                command: 'bootstrap',
                                context: this.params.laData.laChannel,
                                name: o,
                                obj: {
                                    groupID: e
                                }
                            }
                        }
                    })
                }
            }, {
                key: 'previewConfNextPage',
                value: function(e, t) {
                    this.modCommand2('change-preview', {
                        currentPreviewConf: e,
                        destPreviewConf: t
                    })
                }
            }, {
                key: 'checkLoop',
                value: function(e) {
                    var t; var n; var o = (t = this.params) === null || void 0 === t || (n = t.laData) === null || void 0 === n ? void 0 : n.laName
                    this.verto.call('verto.broadcast', {
                        eventChannel: this.params.laData.infoChannel,
                        data: {
                            application: 'conf-control',
                            command: 'check-loop',
                            conferenceName: o
                        }
                    }, e)
                }
            }, {
                key: 'presenter',
                value: function(e) {
                    if (!this.params.hasVid) throw new Error('Conference has no video')
                    this.modCommand('vid-res-id', e.nodeUUID, e.memberID, 'presenter')
                }
            }, {
                key: 'videoFloor',
                value: function(e) {
                    if (!this.params.hasVid) throw new Error('Conference has no video')
                    this.modCommand('vid-floor', e.nodeUUID, e.memberID, 'force')
                }
            }, {
                key: 'banner',
                value: function(e, t) {
                    if (!this.params.hasVid) throw new Error('Conference has no video')
                    this.modCommand('vid-banner', e.nodeUUID, e.memberID, escape(t))
                }
            }, {
                key: 'volumeDown',
                value: function(e) {
                    this.modCommand('volume_out', e.nodeUUID, e.memberID, 'down')
                }
            }, {
                key: 'volumeUp',
                value: function(e) {
                    this.modCommand('volume_out', e.nodeUUID, e.memberID, 'up')
                }
            }, {
                key: 'gainDown',
                value: function(e) {
                    this.modCommand('volume_in', e.nodeUUID, e.memberID, 'down')
                }
            }, {
                key: 'gainUp',
                value: function(e) {
                    this.modCommand('volume_in', e.nodeUUID, e.memberID, 'up')
                }
            }, {
                key: 'transfer',
                value: function(e, t) {
                    this.modCommand('transfer', e.nodeUUID, e.memberID, t)
                }
            }, {
                key: 'lock',
                value: function() {
                    this.modCommand('lock')
                }
            }, {
                key: 'unlock',
                value: function() {
                    this.modCommand('unlock')
                }
            }, {
                key: 'setReservation',
                value: function(e, t) {
                    this.modCommand('vid-res-id', e.nodeUUID, e.memberID, t)
                }
            }, {
                key: 'setLayer',
                value: function(e, t) {
                    this.modCommand('vid-layer', e.nodeUUID, e.memberID, t)
                }
            }, {
                key: 'info',
                value: function(e, t) {
                    var n = {}
                    n.conferenceName = this.params.laData.infoChannel.substr('confernece-info.'.length).split('@').shift(), n.conferenceModChannel = this.params.laData.modChannel, this.execute('conferenceInfo', n, e, t)
                }
            }, {
                key: 'recording',
                value: function(e, t, n) {
                    this.execute2('recording', {
                        action: e
                    }, t, n)
                }
            }, {
                key: 'execute',
                value: function(e, t, n, o) {
                    t || (t = {}), t.conferenceName = this.params.laData.infoChannel.substr('confernece-info.'.length).split('@').shift(), t.conferenceModChannel = this.params.laData.modChannel, this.verto.sendMethod('jsapi', {
                        command: e,
                        data: t
                    }, n, o)
                }
            }, {
                key: 'execute2',
                value: function(e, t, n, o) {
                    t || (t = {}), t.conferenceName = this.params.laData.infoChannel.substr('confernece-info.'.length).split('@').shift(), t.conferenceModChannel = this.params.laData.modChannel, this.verto.sendMethod('jsapi', {
                        command: 'lua',
                        data: {
                            method: 'conference',
                            func: e,
                            data: t
                        }
                    }, n, o)
                }
            }]), e
        }())
        const Ie = xe

        function Ee(e, t, n) {
            return Me.apply(this, arguments)
        }

        function Me() {
            return (Me = s(v().mark(function e(t, n, o) {
                var r, a, i, s, c, l, u, d, p, h, f
                return v().wrap(function(e) {
                    for (;;) {
                        switch (e.prev = e.next) {
                            case 0:
                                return r = function(e) {
                                    return e.kind.indexOf('input') > -1
                                }, e.next = 3, navigator.mediaDevices.enumerateDevices().then(function(e) {
                                    return {
                                        ok: e.filter(r)
                                    }
                                }).catch(function(e) {
                                    return {
                                        err: e
                                    }
                                })
                            case 3:
                                if (!(a = e.sent).err) {
                                    e.next = 6
                                    break
                                }
                                throw String(a.err)
                            case 6:
                                if (i = a.ok, s = function(e) {
                                    return e && e.label
                                }, c = i.every(s), l = function(e) {
                                    return e.label && e.label === t
                                }, u = function(e) {
                                    return e.deviceId === n
                                }, d = function(e) {
                                    return u(e)
                                }, p = i.find(d), h = function(e) {
                                    return u(e) || l(e)
                                }, f = i.find(h), p || c) {
                                    e.next = 19
                                    break
                                }
                                if (void 0 === o) {
                                    e.next = 18
                                    break
                                }
                                return e.abrupt('return', o)
                            case 18:
                                throw new Error('Could not assure device, id is wrong and labels are unavailable')
                            case 19:
                                if (p || f) {
                                    e.next = 23
                                    break
                                }
                                if (void 0 === o) {
                                    e.next = 22
                                    break
                                }
                                return e.abrupt('return', o)
                            case 22:
                                throw new Error('Could not assure device, not found by label nor id')
                            case 23:
                                return e.abrupt('return', p ? p.deviceId : f.deviceId)
                            case 24:
                            case 'end':
                                return e.stop()
                        }
                    }
                }, e)
            }))).apply(this, arguments)
        }
        var Oe, Le, Ve

        function je(e, t) {
            var n = typeof Symbol !== 'undefined' && e[Symbol.iterator] || e['@@iterator']
            if (!n) {
                if (Array.isArray(e) || (n = (function(e, t) {
                    if (e) {
                        if (typeof e === 'string') return Ae(e, t)
                        var n = Object.prototype.toString.call(e).slice(8, -1)
                        return n === 'Object' && e.constructor && (n = e.constructor.name), n === 'Map' || n === 'Set' ? Array.from(e) : n === 'Arguments' || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n) ? Ae(e, t) : void 0
                    }
                }(e))) || t && e && typeof e.length === 'number') {
                    n && (e = n)
                    var o = 0
                    var r = function() {}
                    return {
                        s: r,
                        n: function() {
                            return o >= e.length ? {
                                done: !0
                            } : {
                                done: !1,
                                value: e[o++]
                            }
                        },
                        e: function(e) {
                            throw e
                        },
                        f: r
                    }
                }
                throw new TypeError('Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.')
            }
            var a; var i = !0
            var s = !1
            return {
                s: function() {
                    n = n.call(e)
                },
                n: function() {
                    var e = n.next()
                    return i = e.done, e
                },
                e: function(e) {
                    s = !0, a = e
                },
                f: function() {
                    try {
                        i || n.return == null || n.return()
                    } finally {
                        if (s) throw a
                    }
                }
            }
        }

        function Ae(e, t) {
            (t == null || t > e.length) && (t = e.length)
            for (var n = 0, o = new Array(t); n < t; n++) o[n] = e[n]
            return o
        }

        function Ne(e) {
            if (window.verto_log_level && window.verto_log_level >= e) {
                for (var t, n = arguments.length, o = new Array(n > 1 ? n - 1 : 0), r = 1; r < n; r++) o[r - 1] = arguments[r]
                return (t = console).log.apply(t, o), !0
            }
            return !1
        }
        var Ue = /MicroMessenger/i.test(window.navigator.userAgent)
        var Fe = ((Oe = navigator) === null || void 0 === Oe || (Le = Oe.userAgentData) === null || void 0 === Le ? void 0 : Le.platform) || ((Ve = navigator) === null || void 0 === Ve ? void 0 : Ve.platform) || 'unknown'
        var Be = ['iPad', 'iPhone', 'iPod'].indexOf(Fe) >= 0
        var Ge = function(e, t, n, o) {
            var r = e.split('\r\n')
            return r.forEach(function(e, a) {
                /^a=fmtp:\d*/.test(e) ? r[a] += ';x-google-max-bitrate='.concat(t, ';x-google-min-bitrate=').concat(n, ';x-google-start-bitrate=').concat(o) : /^a=mid:(1|video)/.test(e) && (r[a] += '\r\nb=AS:'.concat(t))
            }), r.join('\r\n')
        }

        function We(e, t, n) {
            return (function(e, t, n, o, r) {
                for (var a = e.length, i = 0; i < a; ++i) { if (e[i].indexOf(o) === 0 && (!r || e[i].toLowerCase().indexOf(r.toLowerCase()) !== -1)) return i }
                return null
            }(e, 0, 0, t, n))
        }

        function He(e, t) {
            console.error('There has been a problem retrieving the streams - did you allow access? Check Device Resolution', t), Je(e, 'onError', t)
        }

        function ze(e, t) {
            console.log('Stream Success'), Je(e, 'onStream', t)
        }

        function qe(e, t) {
            e.mediaData.candidate = t, e.mediaData.candidateList.push(e.mediaData.candidate), Je(e, 'onICE')
        }

        function Je(e, t, n) {
            t in e.options.callbacks && e.options.callbacks[t](e, n)
        }

        function Ke(e) {
            console.log('ICE Complete'), Je(e, 'onICEComplete')
        }

        function Xe(e, t) {
            console.error('Channel Error', t), Je(e, 'onError', t)
        }

        function Ye(e, t) {
            e.mediaData.SDP = e.stereoHack(t.sdp), console.log('ICE SDP'), Je(e, 'onICESDP')
        }

        function $e(e, t) {
            var n = e.getVideoElement()
            var o = e.remoteSDP
            console.log('Remote Stream ', o)
            var r = o.indexOf('m=video') > -1
            o.indexOf('m=video 0') > -1 && (r = !1), n && r && (n.style.display = 'block', Be && (n.setAttribute('playsinline', !0), Ue && n.setAttribute('webkit-playsinline', !0))), Ne(1) && t.getTracks().forEach(function(e) {
                console.log('trackid', e.id, 'kind', e.kind, 'label', e.label, 'muted', e.muted, 'readyState', e.readyState, 'remote', e.remote, 'enabled', e.enabled)
            })
            var a = e.getAudioElement()
            Ne(1) && console.trace('REMOTE STREAM', t, a),
            (function(e, t) {
                e && void 0 !== e.srcObject ? (e.autoplay = !0, e.srcObject = t, Be && Ue && e.play()) : console.error('Error attaching stream to element.')
            }(a, t)), e.remoteStream = t,
            (function(e, t) {
                console.log('Remote Stream Success'), Je(e, 'onRemoteStream', t)
            }(e, t))
        }

        function Qe(e, t) {
            e.mediaData.SDP = e.stereoHack(t.sdp), e.offerSdpInfo = e.checkOfferSdpVideo(t.sdp), e.offerSdpVideoFirst = e.offerSdpInfo.video_first, e.offerSdpVideoFirst ? console.log('video first') : console.log('audio first'), console.log('Offer SDP============'), Je(e, 'onOfferSDP')
        }

        function Ze(e) {
            return et.apply(this, arguments)
        }

        function et() {
            return et = s(v().mark(function e(t) {
                var n, o, r, a, i, c, l, u, d, p, h, f, m, g, y, b, k, S, C, w, P, T, _, D, R, x, I, E, M, O, L, V, j, A, N, U, F, B, G, W, H, z, q
                return v().wrap(function(e) {
                    for (;;) {
                        switch (e.prev = e.next) {
                            case 0:
                                if (q = function(e) {
                                    t.onChannelError && t.onChannelError(e), console.error('sdp error:', e)
                                }, z = function() {}, H = function() {
                                    B.onmessage = function(e) {
                                        t.onChannelMessage && t.onChannelMessage(e)
                                    }, B.onopen = function() {
                                        t.onChannelOpened && t.onChannelOpened(B)
                                    }, B.onclose = function(e) {
                                        t.onChannelClosed && t.onChannelClosed(e), console.warn('WebRTC DataChannel closed', e)
                                    }, B.onerror = function(e) {
                                        t.onChannelError && t.onChannelError(e), console.error('WebRTC DataChannel error', e)
                                    }
                                }, W = function() {
                                    B = l.createDataChannel(t.channel || 'RTCDataChannel', {
                                        reliable: !1
                                    }), H()
                                }, G = function() {
                                    t.onChannelMessage && W()
                                }, F = function() {
                                    return (F = s(v().mark(function e() {
                                        var n
                                        return v().wrap(function(e) {
                                            for (;;) {
                                                switch (e.prev = e.next) {
                                                    case 0:
                                                        if (t.type === 'answer') {
                                                            e.next = 2
                                                            break
                                                        }
                                                        return e.abrupt('return')
                                                    case 2:
                                                        return e.prev = 2, e.next = 5, l.createAnswer()
                                                    case 5:
                                                        (n = e.sent).sdp = n.sdp, l.setLocalDescription(n), t.onAnswerSDP && t.onAnswerSDP(n), e.next = 14
                                                        break
                                                    case 11:
                                                        e.prev = 11, e.t0 = e.catch(2), q(e.t0)
                                                    case 14:
                                                    case 'end':
                                                        return e.stop()
                                                }
                                            }
                                        }, e, null, [
                                            [2, 11]
                                        ])
                                    }))).apply(this, arguments)
                                }, U = function() {
                                    return F.apply(this, arguments)
                                }, N = function() {
                                    return (N = s(v().mark(function e(n) {
                                        var o, r, a, i
                                        return v().wrap(function(e) {
                                            for (;;) {
                                                switch (e.prev = e.next) {
                                                    case 0:
                                                        if (t.onOfferSDP) {
                                                            e.next = 2
                                                            break
                                                        }
                                                        return e.abrupt('return')
                                                    case 2:
                                                        return e.prev = 2, window.verto_log_level && window.verto_log_level > 3 && console.log('createOffer constraints: ', t.constraints), e.next = 6, l.createOffer(t.constraints)
                                                    case 6:
                                                        o = e.sent, n ? (r = n.max, a = n.min, i = n.start, o.sdp = Ge(o.sdp, r, a, i)) : o.sdp = o.sdp, l.setLocalDescription(o), t.onOfferSDP(o), e.next = 15
                                                        break
                                                    case 12:
                                                        e.prev = 12, e.t0 = e.catch(2), q(e.t0)
                                                    case 15:
                                                    case 'end':
                                                        return e.stop()
                                                }
                                            }
                                        }, e, null, [
                                            [2, 12]
                                        ])
                                    }))).apply(this, arguments)
                                }, A = function(e) {
                                    return N.apply(this, arguments)
                                }, d = function() {
                                    o = !0, n = null, t.onICEComplete && t.onICEComplete(), (t.type === 'offer' || !u && t.onICESDP) && t.onICESDP(l.localDescription)
                                }, n = !1, o = !1, r = {}, a = [{
                                    urls: ['stun:stun.freeswitch.org']
                                }], t.turnServer && a.push(t.turnServer), i = t.verto_rtc, t.iceServers && (typeof t.iceServers === 'boolean' ? r.iceServers = a : r.iceServers = t.iceServers), r.bundlePolicy = 'max-compat', c = ['unified-plan', 'plan-b'], r.sdpSemantics = c[0], (l = new window.RTCPeerConnection(r)).ontrack = function(e) {
                                    var n = e.streams[0]
                                    n.oninactive = function() {
                                        t.onRemoteStreamEnded && t.onRemoteStreamEnded(n)
                                    }, t.onRemoteStream && t.onRemoteStream(n)
                                }, G(), u = 0, l.onicecandidate = function(e) {
                                    o || (n || (n = setTimeout(d, 1e3)), e ? e.candidate && t.onICE(e.candidate) : (o = !0, n && (clearTimeout(n), n = null), d()))
                                }, l.onnegotiationneeded = function() {
                                    Ne(1) && console.log('onnegotiationneeded')
                                }, t.type !== 'answer') {
                                    e.next = 40
                                    break
                                }
                                return e.prev = 31, e.next = 34, l.setRemoteDescription(new window.RTCSessionDescription(t.offerSDP))
                            case 34:
                                z(), e.next = 40
                                break
                            case 37:
                                e.prev = 37, e.t0 = e.catch(31), q(e.t0)
                            case 40:
                                if (t.attachStream && (t.attachStream.getAudioTracks().forEach(function(e) {
                                    l.addTrack(e, t.attachStream)
                                }), t.attachStream.getVideoTracks().forEach(function(e) {
                                    l.addTrack(e, t.attachStream)
                                }), t.attachStream.oninactive = function(e) {
                                    var n
                                    (n = t.onLocalStreamInactive) === null || void 0 === n || n.call(null, e)
                                }), t.attachStreams && t.attachStreams.length) { for (p = t.attachStreams, h = 0; h < p.length; h++) l.addStream(p[h]) }
                                if (window.RTCRtpTransceiver && 'setCodecPreferences' in window.RTCRtpTransceiver.prototype) {
                                    if (i && i.options.videoParams.videoCodec && (f = RTCRtpSender.getCapabilities('video'), m = f.codecs, g = i.options.videoParams.videoCodec, y = l.getTransceivers().find(function(e) {
                                        return e.sender && e.sender.track.kind === 'video'
                                    }))) {
                                        Ne(1, 'set prefer video codec to ', g), b = new Set([]), k = je(m)
                                        try {
                                            for (k.s(); !(S = k.n()).done;) {
                                                if (C = S.value, typeof g === 'string') C.mimeType.toLowerCase().indexOf(''.concat(g).toLowerCase()) !== -1 && b.add(C)
                                                else if (Array.isArray(g)) {
                                                    w = je(g)
                                                    try {
                                                        for (w.s(); !(P = w.n()).done;) T = P.value, C.mimeType.toLowerCase().indexOf(''.concat(T).toLowerCase()) !== -1 && b.add(C)
                                                    } catch (e) {
                                                        w.e(e)
                                                    } finally {
                                                        w.f()
                                                    }
                                                }
                                            }
                                        } catch (e) {
                                            k.e(e)
                                        } finally {
                                            k.f()
                                        }
                                        console.log('setCodecPreferences', b), y.setCodecPreferences(Array.from(b))
                                    }
                                    if (i && i.options.audioParams.audioCodec && (_ = RTCRtpSender.getCapabilities('audio'), D = _.codecs, R = i.options.audioParams.audioCodec, x = l.getTransceivers().find(function(e) {
                                        return e.sender && e.sender.track.kind === 'audio'
                                    }))) {
                                        Ne(1, 'set prefer audio codec to ', R), I = new Set([]), E = je(D)
                                        try {
                                            for (E.s(); !(M = E.n()).done;) {
                                                if (O = M.value, typeof R === 'string') O.mimeType.toLowerCase().indexOf(''.concat(R).toLowerCase()) !== -1 && I.add(O)
                                                else if (Array.isArray(R)) {
                                                    L = je(R)
                                                    try {
                                                        for (L.s(); !(V = L.n()).done;) j = V.value, O.mimeType.toLowerCase().indexOf(''.concat(j).toLowerCase()) !== -1 && I.add(O)
                                                    } catch (e) {
                                                        L.e(e)
                                                    } finally {
                                                        L.f()
                                                    }
                                                }
                                            }
                                        } catch (e) {
                                            E.e(e)
                                        } finally {
                                            E.f()
                                        }
                                        console.log('setCodecPreferences', I), x.setCodecPreferences(Array.from(I))
                                    }
                                } else console.error('not support setCodecPreferences')
                                if (!t.onChannelMessage && t.onChannelMessage) {
                                    e.next = 49
                                    break
                                }
                                return e.next = 47, A(t.videoBandwidth)
                            case 47:
                                return e.next = 49, U(t.videoBandwidth)
                            case 49:
                                return e.abrupt('return', {
                                    addAnswerSDP: function(e, t, n) {
                                        l.setRemoteDescription(new window.RTCSessionDescription(e)).then(t).catch(n)
                                    },
                                    setRemoteDescription: (function() {
                                        var e = s(v().mark(function e(t) {
                                            return v().wrap(function(e) {
                                                for (;;) {
                                                    switch (e.prev = e.next) {
                                                        case 0:
                                                            return e.next = 2, l.setRemoteDescription(new window.RTCSessionDescription(t))
                                                        case 2:
                                                            return e.abrupt('return', e.sent)
                                                        case 3:
                                                        case 'end':
                                                            return e.stop()
                                                    }
                                                }
                                            }, e)
                                        }))
                                        return function(t) {
                                            return e.apply(this, arguments)
                                        }
                                    }()),
                                    addICE: function(e) {
                                        l.addIceCandidate(new window.RTCIceCandidate({
                                            sdpMLineIndex: e.sdpMLineIndex,
                                            candidate: e.candidate
                                        }))
                                    },
                                    replaceTrack2: function(e, t, n) {
                                        console.info('old_stream:', e), console.info('new_stream:', t)
                                        var o = null
                                        if (n == 'useCamera') o = t.getVideoTracks()[0]
                                        else if (n == 'useMic') o = t.getAudioTracks()[0]
                                        else {
                                            if (n != 'audio') return void console.error('unknown key:', n)
                                            o = t.getAudioTracks()[0]
                                        }
                                        var r; var a = l.getSenders().find(function(e) {
                                            var t
                                            return ((t = e.track) === null || void 0 === t ? void 0 : t.kind) == o.kind
                                        })
                                        a ? ((r = a.track) === null || void 0 === r || r.stop(), a.replaceTrack(o)) : e && e.addTrack(o)
                                    },
                                    replaceTrack: (function() {
                                        var e = s(v().mark(function e(n, o) {
                                            var r, a, i, s, c, l, u
                                            return v().wrap(function(e) {
                                                for (;;) {
                                                    switch (e.prev = e.next) {
                                                        case 0:
                                                            if ((r = o.kind) !== 'audio') {
                                                                e.next = 13
                                                                break
                                                            }
                                                            if (console.log('replace track audio'), i = n.getSenders().find(function(e) {
                                                                var t
                                                                return ((t = e.track) === null || void 0 === t ? void 0 : t.kind) === 'audio'
                                                            })) {
                                                                e.next = 7
                                                                break
                                                            }
                                                            return console.error('no sender for audio'), e.abrupt('return')
                                                        case 7:
                                                            return i.track && (i.track.stop(), (s = t.attachStream) === null || void 0 === s || s.removeTrack(i.track)), (a = t.attachStream) === null || void 0 === a || a.addTrack(o), e.next = 11, i.replaceTrack(o)
                                                        case 11:
                                                            e.next = 27
                                                            break
                                                        case 13:
                                                            if (r !== 'video') {
                                                                e.next = 26
                                                                break
                                                            }
                                                            if (window.verto_log_level && window.verto_log_level > 2 && console.log('begin replace track video ', o.id, o.label, o.contentHint), l = n.getSenders().find(function(e) {
                                                                var t
                                                                return ((t = e.track) === null || void 0 === t ? void 0 : t.kind) === 'video'
                                                            }), l) {
                                                                e.next = 19
                                                                break
                                                            }
                                                            return console.error('no sender for audio'), e.abrupt('return')
                                                        case 19:
                                                            return l.track && (l.track.stop(), (u = t.attachStream) === null || void 0 === u || u.removeTrack(l.track)), (c = t.attachStream) === null || void 0 === c || c.addTrack(o), e.next = 23, l.replaceTrack(o)
                                                        case 23:
                                                            window.verto_log_level && window.verto_log_level > 2 && console.log('replace track video done'), e.next = 27
                                                            break
                                                        case 26:
                                                            console.error('Unknown track kind', r)
                                                        case 27:
                                                        case 'end':
                                                            return e.stop()
                                                    }
                                                }
                                            }, e)
                                        }))
                                        return function(t, n) {
                                            return e.apply(this, arguments)
                                        }
                                    }()),
                                    peer: l,
                                    channel: B,
                                    sendData: function(e) {
                                        B && B.send(e)
                                    },
                                    stop: function() {
                                        l.getSenders().forEach(function(e) {
                                            var t, n, o, r
                                            window.verto_log_level && window.verto_log_level > 2 && console.log('sender track stop ', (n = e.track) === null || void 0 === n ? void 0 : n.kind, (o = e.track) === null || void 0 === o ? void 0 : o.readyState, (r = e.track) === null || void 0 === r ? void 0 : r.id), (t = e.track) === null || void 0 === t || t.stop()
                                        }), l.getReceivers().forEach(function(e) {
                                            var t, n, o
                                            Ne('receiver track stop ', (t = e.track) === null || void 0 === t ? void 0 : t.kind, (n = e.track) === null || void 0 === n ? void 0 : n.id), (o = e.track) === null || void 0 === o || o.stop()
                                        }), l.close(), t.attachStream ? (t.attachStream.getAudioTracks().forEach(function(e) {
                                            e.stop()
                                        }), t.attachStream.getVideoTracks().forEach(function(e) {
                                            e.stop()
                                        }), typeof t.attachStream.stop === 'function' && t.attachStream.stop()) : console.log('no attactchStream')
                                    },
                                    addStream: function(e) {
                                        console.debug('addStream::::::::::::::::::', e.getVideoTracks()), e.getAudioTracks().forEach(function(t) {
                                            l.addTrack(t, e)
                                        }), e.getVideoTracks().forEach(function(t) {
                                            l.addTrack(t, e)
                                        })
                                    },
                                    replaceVideoTrack: function(e) {
                                        console.log('replace to track:', e), console.log('senders:', l.getSenders()), l.getSenders()[1].replaceTrack(e)
                                    },
                                    updateVideoTrack: function(e, t) {
                                        console.info('old_stream:', e), console.log('new_stream:', t)
                                        var n = t.getVideoTracks()[0]
                                        var o = l.getSenders().find(function(e) {
                                            var t
                                            return ((t = e.track) === null || void 0 === t ? void 0 : t.kind) == n.kind
                                        })
                                        e && e.getVideoTracks()[0].stop(), o ? o.replaceTrack(n) : l.addTrack(n, e)
                                    },
                                    muteTrack: function(e, t) {
                                        console.info('close ' + t), e ? t == 'useMic' ? e.getAudioTracks()[0].enabled = !1 : t == 'useCamera' ? e.getVideoTracks()[0].enabled = !1 : t == 'useSpeak' ? e.getAudioTracks()[0].enabled = !1 : console.error('unknown key:', t) : console.error('stream is null')
                                    },
                                    unMuteTrack: function(e, t) {
                                        console.info('open ' + t), e ? t == 'useMic' ? e.getAudioTracks()[0].enabled = !0 : t == 'useCamera' ? e.getVideoTracks()[0].enabled = !0 : t == 'useSpeak' ? e.getAudioTracks()[0].enabled = !0 : console.error('unknown key:', t) : console.error('stream is null')
                                    },
                                    updateRtpEncodingParameters: function(e, t, n, o, r) {
                                        var a = e.getVideoTracks()[0]
                                        if (!a) return console.error('track is null'), void (r && r())
                                        Ne(2, 'updateRtpEncodingParameters', t, n)
                                        var i = l.getSenders().find(function(e) {
                                            var t
                                            return ((t = e.track) === null || void 0 === t ? void 0 : t.kind) == a.kind
                                        })
                                        var s = i.getParameters()
                                        s.encodings || (s.encodings = [{}]), s.encodings[0][t] = n, i.setParameters(s), o && o()
                                    },
                                    createOffer: function() {
                                        console.error('dont want go here!'), A(null, {
                                            offerToReceiveAudio: !0,
                                            offerToReceiveVideo: !0
                                        })
                                    },
                                    getSenders: function() {
                                        return l.getSenders()
                                    },
                                    getReceivers: function() {
                                        return l.getReceivers()
                                    }
                                })
                            case 50:
                            case 'end':
                                return e.stop()
                        }
                    }
                }, e, null, [
                    [31, 37]
                ])
            })), et.apply(this, arguments)
        }
        var tt = {}

        function nt(e, t) {
            if (e && e.localVideo) {
                if (e.localStream = t, typeof e.localVideo === 'function') {
                    var n = e.localVideo()
                    n ? (n.srcObject = t, n.autoplay = !0, n.style.display = 'block', Be && (n.setAttribute('playsinline', !0), Ue && (n.setAttribute('webkit-playsinline', !0), n.play()))) : console.error('localVideo function did not return an element')
                } else {
                    var o = e.localVideo
                    o.srcObject = t, o.autoplay = !0, o.style.display = 'block', Be && (o.setAttribute('playsinline', !0), Ue && (o.setAttribute('webkit-playsinline', !0), o.play()))
                }
            } e.localVideoStream = t
        }

        function ot(e) {
            if (typeof e === 'function') {
                var t = e()
                t ? (t.srcObject = null, t.style.display = 'none') : console.error('localVideo function did not return an element')
            } else e.srcObject = null, e.style.display = 'none'
        }

        function rt(e, t) {
            if (void 0 === t && void 0 === e) return Promise.resolve(e)
            if (c(e) === 'object' && !e.deviceId) return Promise.resolve(e)
            if (e.deviceId) {
                if (typeof e.deviceId === 'string') {
                    return new Promise(function(n) {
                        Ee(t, e.deviceId).then(function(t) {
                            n(Object.assign({}, e, {
                                deviceId: t
                            }))
                        }).catch(function() {
                            n(e)
                        })
                    })
                }
                if (c(e.deviceId) === 'object' && typeof e.deviceId.exact === 'string') {
                    return new Promise(function(n) {
                        Ee(t, e.deviceId.exact).then(function(t) {
                            n(at(t, e))
                        }).catch(function() {
                            n(e)
                        })
                    })
                }
            }
            return Promise.resolve(e)
        }

        function at(e, t) {
            return e == 'user' ? Object.assign({}, t || {}, {
                facingMode: 'user'
            }) : e == 'user_default' ? Object.assign({}, t || {}, {
                facingMode: 'user',
                deviceID: 'default'
            }) : e == 'environment' || e == 'env' ? Object.assign({}, t || {}, {
                facingMode: {
                    exact: 'environment'
                }
            }) : Object.assign({}, t || {}, {
                deviceId: {
                    exact: e
                }
            })
        }

        function it(e) {
            var t = e.constraints || {
                audio: !0,
                video: tt
            }
            Promise.all([rt(t.audio, e.useMicLabel), rt(t.video, e.useCameraLabel)]).then(function(t) {
                !(function(e, t) {
                    if (e.screen && navigator.mediaDevices.getDisplayMedia) {
                        return t.video = !0, t.audio = !0, void navigator.mediaDevices.getDisplayMedia(t).then(function(t) {
                            Ne(2, 'getDisplayMedia', t), e.onsuccess && e.onsuccess(t)
                        }).catch(e.onerror || function(e) {
                            console.error(e)
                        })
                    }
                    Ne(2) && console.log('trustyGetUserMedia', e, t), navigator.mediaDevices.getUserMedia({ video: true, audio: true })
                        .then(stream => {
                            Ne(2, 'GetMediaStream:', stream), e.localVideo && nt(e, stream), e.onsuccess && e.onsuccess(stream)
                        })
                        .catch(error => {
                            navigator.mediaDevices.getUserMedia({ audio: true }).then(v => {
                                Ne(2, 'GetMediaStream:', v), e.localVideo && nt(e, v), e.onsuccess && e.onsuccess(v)
                            }).catch(e => {

                            })
                        })
                }(e, {
                    audio: t[0],
                    video: t[1]
                }))
            }).catch(function(t) {
                console.error('Unexpected error on media id assurance attempts:', t, 'Options:', e)
            })
        }
        var st = [
            [160, 120],
            [320, 180],
            [320, 240],
            [640, 360],
            [640, 480],
            [1280, 720],
            [1920, 1080]
        ]
        var ct = 0
        var lt = 0
        var ut = (function() {
            function e(t) {
                if (p(this, e), this.validRes = [], this.options = Object.assign({
                    useVideo: null,
                    useStereo: !1,
                    userData: null,
                    localVideo: null,
                    screenShare: !1,
                    useCamera: 'any',
                    iceServers: !1,
                    videoParams: {},
                    audioParams: {},
                    callbacks: {
                        onICEComplete: function() {},
                        onICE: function() {},
                        onOfferSDP: function() {}
                    },
                    useStream: null
                }, t), this.remoteStream = null, this.audioEnabled = !0, this.videoEnabled = !0, this.peer = null, this.mediaData = {
                    SDP: null,
                    profile: {},
                    candidateList: []
                }, this.constraints = {
                    offerToReceiveAudio: this.options.useSpeak !== 'none',
                    offerToReceiveVideo: !!this.options.useVideo
                }, typeof this.options.useVideo === 'function') {
                    var n = this.getVideoElement()
                    n && (n.style.display = 'none')
                } else this.options.useVideo && (this.options.useVideo.style.display = 'none')
                this.offerSdpVideoFirst = !1
            }
            var t, n, o, r
            return f(e, [{
                key: 'updateOptions',
                value: function(e) {
                    Object.assign(this.options, e)
                }
            }, {
                key: 'useVideo',
                value: function(e, t) {
                    if (e ? (this.options.useVideo = e, this.options.localVideo = t, this.constraints.offerToReceiveVideo = !0) : (this.options.useVideo = null, this.options.localVideo = null, this.constraints.offerToReceiveVideo = !1), this.options.useVideo) {
                        if (typeof this.options.useVideo === 'function') {
                            var n = this.getVideoElement()
                            n && (n.style.display = 'none')
                        } else this.options.useVideo.style.display = 'none'
                    }
                }
            }, {
                key: 'useStereo',
                value: function(e) {
                    this.options.useStereo = e
                }
            }, {
                key: 'changeAudio',
                value: function(e) {
                    var t = document.querySelector(e)
                    t && (this.options.useAudio = t)
                }
            }, {
                key: 'changeVideo',
                value: function(e) {
                    var t = document.querySelector(e)
                    t && (console.log('change video to', t), this.options.useVideo = t, this.constraints.offerToReceiveVideo = !0)
                }
            }, {
                key: 'changeLocalVideo',
                value: function(e) {
                    var t = document.querySelector(e)
                    t && (console.log('change video to', t), this.options.localVideo = t)
                }
            }, {
                key: 'stereoHack',
                value: function(e) {
                    if (!this.options.useStereo) return e
                    var t; var n; var o; var r; var a = e.split('\r\n')
                    var i = We(a, 'a=rtpmap', 'opus/48000')
                    if (!i) return e
                    n = a[i], o = new RegExp('a=rtpmap:(\\d+) \\w+\\/\\d+')
                    var s = We(a, 'a=fmtp:' + (t = (r = n.match(o)) && r.length === 2 ? r[1] : null).toString())
                    return s === null ? a[i] = a[i] + '\r\na=fmtp:' + t.toString() + ' stereo=1; sprop-stereo=1' : a[s] = a[s].concat('; stereo=1; sprop-stereo=1'), a.join('\r\n')
                }
            }, {
                key: 'updateSdpOrder',
                value: function(e) {
                    var t = (e.match(/m=audio/g) || []).length
                    var n = (e.match(/m=video/g) || []).length
                    t !== 1 && n !== 1 && console.warn('more than 1 video or audio tracks')
                    var o = e.indexOf('m=audio')
                    var r = e.indexOf('m=video')
                    if (r < o) {
                        var a = e.substring(0, r)
                        var i = e.substring(r, o)
                        var s = e.substring(o)
                        var c = ''.concat(a).concat(s).concat(i)
                        return console.log('reverse sdp: \n', c), c
                    }
                }
            }, {
                key: 'checkOfferSdpVideo',
                value: function(e) {
                    var t = (e.match(/m=audio/g) || []).length
                    var n = (e.match(/m=video/g) || []).length
                    t !== 1 && n !== 1 && console.warn('more than 1 video or audio tracks')
                    var o = e.indexOf('m=audio')
                    var r = e.indexOf('m=video')
                    var a = !1
                    return r > -1 && r < o && (a = !0), {
                        video_first: a,
                        hasAudio: o !== -1,
                        hasVideo: r !== -1
                    }
                }
            }, {
                key: 'asyncTrustyGetUserMedia',
                value: (r = s(v().mark(function e(t, n) {
                    var o, r, a, i
                    return v().wrap(function(e) {
                        for (;;) {
                            switch (e.prev = e.next) {
                                case 0:
                                    if (!t.screen) {
                                        e.next = 8
                                        break
                                    }
                                    if (navigator.mediaDevices.getDisplayMedia) {
                                        e.next = 4
                                        break
                                    }
                                    throw new Error('getDisplayMedia is not supported')
                                case 4:
                                    return o = Object.assign({
                                        video: {
                                            width: {
                                                ideal: 1920,
                                                max: 1920
                                            },
                                            height: {
                                                ideal: 1080,
                                                max: 1080
                                            },
                                            frameRate: {
                                                ideal: 15,
                                                max: 15
                                            }
                                        },
                                        audio: {
                                            autoGainControl: !0,
                                            echoCancellation: !0,
                                            noiseSuppression: !0
                                        }
                                    }, n), e.abrupt('return', navigator.mediaDevices.getDisplayMedia(o))
                                case 8:
                                    return r = this.options.videoParams.vertoBestFrameRate || 15, a = this.options.videoParams.minFrameRate || 15, i = Object.assign({
                                        video: {
                                            width: {
                                                min: this.options.videoParams.minWidth,
                                                max: this.options.videoParams.maxWidth,
                                                ideal: this.options.videoParams.idealWidth
                                            },
                                            height: {
                                                min: this.options.videoParams.minHeight,
                                                max: this.options.videoParams.maxHeight,
                                                ideal: this.options.videoParams.idealHeight
                                            },
                                            frameRate: {
                                                min: a,
                                                ideal: r
                                            }
                                        }
                                    }, n), e.abrupt('return', navigator.mediaDevices.getUserMedia(i))
                                case 12:
                                case 'end':
                                    return e.stop()
                            }
                        }
                    }, e, this)
                })), function(e, t) {
                    return r.apply(this, arguments)
                })
            }, {
                key: 'answer',
                value: function(e, t, n) {
                    this.remoteSDP = e, this.peer.addAnswerSDP({
                        type: 'answer',
                        sdp: e
                    }, t, n)
                }
            }, {
                key: 'replaceTrack',
                value: (o = s(v().mark(function e(t) {
                    var n
                    return v().wrap(function(e) {
                        for (;;) {
                            switch (e.prev = e.next) {
                                case 0:
                                    if (this.peer) {
                                        e.next = 2
                                        break
                                    }
                                    throw new Error('No peer connection')
                                case 2:
                                    if (t) {
                                        e.next = 4
                                        break
                                    }
                                    throw new Error('No track')
                                case 4:
                                    return n = this.peer.peer, e.next = 7, this.peer.replaceTrack(n, t)
                                case 7:
                                case 'end':
                                    return e.stop()
                            }
                        }
                    }, e, this)
                })), function(e) {
                    return o.apply(this, arguments)
                })
            }, {
                key: 'updateInputDeviceParam',
                value: function(e, t, n, o) {
                    var r = this
                    if (r.screenStream) console.error('Not allow udpate ' + e + ' for share screen')
                    else if (t != 'none') {
                        var a = {}
                        if (a[e] = t, e == 'useCamera') {
                            var i = r.localStream.getVideoTracks()[0]
                            i && (Ne(1, 'stop old track', i), i.stop())
                        } else {
                            if (e != 'useMic') return void console.error('unknown key:', e)
                            var s = r.localStream.getAudioTracks()[0]
                            s && s.stop()
                        }
                        r.options = Object.assign(r.options, a)
                        var c = this.getMediaParams()
                        console.log('update_' + e + ':', t), r.screenStream ? it({
                            constraints: {
                                audio: !1,
                                video: c.video
                            },
                            screen: !0,
                            onsuccess: l,
                            onerror: function(t) {
                                o && o(), console.error('update share media ' + e + ' error!', t)
                            }
                        }) : it({
                            constraints: {
                                audio: c.audio,
                                video: c.video
                            },
                            screen: !1,
                            onsuccess: l,
                            onerror: function(t) {
                                o && o(), console.error('update ' + e + ' error!', t)
                            }
                        })
                    } else r.peer.muteTrack(r.localStream, e)

                    function l(t) {
                        r.screenStream ? (r.peer.replaceTrack2(r.screenStream, t, e), r.screenStream = t) : (r.peer.replaceTrack2(r.localStream, t, e), r.localStream = t), n && n()
                    }
                }
            }, {
                key: 'updateVideoParams',
                value: function(e) {
                    var t = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : function() {}
                    var n = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : function() {}
                    var o = this
                    if (o.screenStream) console.error('Not allow udpate  for share screen')
                    else {
                        o.options.videoParams = Object.assign(o.options.videoParams, e)
                        var r = this.getMediaParams()
                        console.log('update_', e), o.screenStream ? it({
                            constraints: {
                                audio: !1,
                                video: r.video
                            },
                            screen: !0,
                            onsuccess: a,
                            onerror: function(t) {
                                console.error('update share media ', e, ' error!', t), n()
                            }
                        }) : it({
                            constraints: {
                                audio: r.audio,
                                video: r.video
                            },
                            screen: !1,
                            onsuccess: a,
                            onerror: function(e) {
                                console.error('update  error!', e), n(e)
                            }
                        })
                    }

                    function a(e) {
                        o.screenStream ? (o.peer.updateVideoTrack(o.screenStream, e), o.screenStream = e) : (o.peer.updateVideoTrack(o.localStream, e), o.localStream = e), t()
                    }
                }
            }, {
                key: 'updateAudioParams',
                value: function(e) {
                    var t = this
                    if (t.screenStream) console.error('Not allow udpate audioParams for share screen')
                    else {
                        t.options.audioParams = Object.assign({}, e)
                        var n = this.getMediaParams()
                        it({
                            constraints: {
                                audio: n.audio,
                                video: n.video
                            },
                            screen: !1,
                            onsuccess: function(e) {
                                t.peer.replaceTrack2(t.localStream, e, 'audio'), t.localStream = e
                            },
                            onerror: function(e) {
                                console.error('update audioParams error!', e)
                            }
                        })
                    }
                }
            }, {
                key: 'updateEncodingParameters',
                value: function(e, t, n, o) {
                    var r = this
                    r.screenStream ? console.error('Not allow udpate ' + e + ' for share screen') : (e == 'maxBitrate' && t && (t = 1e3 * parseInt(t)), r.peer.updateRtpEncodingParameters(r.localStream, e, t, n, o))
                }
            }, {
                key: 'stopPeer',
                value: function() {
                    this.peer && this.peer.stop()
                }
            }, {
                key: 'stop',
                value: function() {
                    var e = this
                    if (this.remoteStream) {
                        var t = this.remoteStream.getTracks()
                        t == null || t.forEach(function(e) {
                            Ne(1, 'stop remote track', e), e.stop()
                        })
                    }
                    if (typeof this.options.useVideo === 'function') {
                        var n = this.getVideoElement()
                        n && (n.style.display = 'none', n.srcObject = null, n.src = '')
                    } else this.options.useVideo && (this.options.useVideo.style.display = 'none', this.options.useVideo.srcObject = null, this.options.useVideo.src = '')
                    if (e.localStream && !e.options.useStream ? (typeof e.localStream.stop === 'function' ? (console.log('stream stopppp'), e.localStream.stop()) : e.localStream.active ? e.localStream.getTracks().forEach(function(e) {
                        window.verto_log_level && window.verto_log_level > 2 && console.log('stopping track', e), e.stop()
                    }) : console.log('not active!'), e.localStream = null) : console.log('wtf ???'), e.options.localVideo && ot(e.options.localVideo), e.options.localVideoStream && !e.options.useStream) {
                        if (typeof e.options.localVideoStream.stop === 'function') e.options.localVideoStream.stop()
                        else if (e.options.localVideoStream.active) {
                            var o = e.options.localVideoStream.getTracks()
                            console.log(o), o.forEach(function(e) {
                                console.log('stop', e), e.stop()
                            })
                        }
                    }
                    e.peer && (console.log('stopping peer'), e.peer.stop())
                }
            }, {
                key: 'getMute',
                value: function() {
                    return this.audioEnabled
                }
            }, {
                key: 'setMute',
                value: function(e) {
                    var t = this
                    if (!t.localStream) return !1
                    for (var n = t.localStream.getAudioTracks(), o = 0, r = n.length; o < r; o++) {
                        switch (e) {
                            case 'on':
                                n[o].enabled = !0
                                break
                            case 'off':
                                n[o].enabled = !1
                                break
                            case 'toggle':
                                n[o].enabled = !n[o].enabled
                        }
                        t.audioEnabled = n[o].enabled
                    }
                    return !t.audioEnabled
                }
            }, {
                key: 'getVideoMute',
                value: function() {
                    return this.videoEnabled
                }
            }, {
                key: 'setVideoMute',
                value: function(e) {
                    var t = this
                    if (!t.localStream) return !1
                    for (var n = t.localStream.getVideoTracks(), o = 0, r = n.length; o < r; o++) {
                        switch (e) {
                            case 'on':
                                n[o].enabled = !0
                                break
                            case 'off':
                                n[o].enabled = !1
                                break
                            case 'toggle':
                                n[o].enabled = !n[o].enabled
                        }
                        t.videoEnabled = n[o].enabled
                    }
                    return !t.videoEnabled
                }
            }, {
                key: 'getAudioParams',
                value: function() {
                    var e
                    return this.options.useMic && this.options.useMic === 'none' ? (console.log('Microphone Disabled'), e = !1) : this.options.videoParams && this.options.screenShare ? (console.info('SCREEN SHARE', this.options.videoParams), e = !1) : (e = {}, this.options.audioParams && (e = this.options.audioParams), this.options.useMic !== 'any' && (e.deviceId = {
                        exact: this.options.useMic
                    })), e
                }
            }, {
                key: 'getMediaParams',
                value: function() {
                    var e; var t = this
                    if (this.options.useMic && this.options.useMic === 'none' ? (console.log('Microphone Disabled'), e = !1) : this.options.videoParams && this.options.screenShare ? (console.info('SCREEN SHARE', this.options.videoParams), e = !1) : (e = {}, this.options.audioParams && (e = this.options.audioParams), this.options.useMic !== 'any' && (e.deviceId = {
                        exact: this.options.useMic
                    })), this.options.useVideo && this.options.localVideo) {
                        var n = {
                            audio: !1,
                            video: {
                                width: {
                                    min: this.options.videoParams.minWidth,
                                    max: this.options.videoParams.maxWidth,
                                    ideal: this.options.videoParams.idealWidth
                                },
                                height: {
                                    min: this.options.videoParams.minHeight,
                                    max: this.options.videoParams.maxHeight,
                                    ideal: this.options.videoParams.idealHeight
                                }
                            }
                        }
                        if (Ne(2) && console.log('get local video stream begin', this.options.useVideo, this.options.useCamera), this.options.useVideo && this.options.useCamera && this.options.useCamera !== 'none' && this.options.useCamera !== 'any') {
                            var o = this.options.useCamera
                            o == 'user' ? n.video.facingMode = 'user' : o == 'user_default' ? (n.video.facingMode = 'user', n.video.deviceId = 'default') : o == 'environment' || o == 'env' ? n.video.facingMode = {
                                exact: 'environment'
                            } : n.video.deviceId = {
                                exact: this.options.useCamera
                            }
                        }
                        it({
                            constraints: n,
                            localVideo: this.options.localVideo,
                            useCameraLabel: this.options.useCameraLabel,
                            useMicLabel: this.options.useMicLabel,
                            onsuccess: function(e) {
                                t.options.localVideoStream = e, console.log('local video ready')
                            },
                            onerror: function(e) {
                                console.error('local video error!', e)
                            }
                        })
                    }
                    var r = {}
                    var a = this.options.videoParams.vertoBestFrameRate
                    a || (a = this.options.videoParams.idealFrameRate)
                    var i = this.options.videoParams.minFrameRate || 15
                    var s = this.options.videoParams.maxFrameRate || 20
                    if (delete this.options.videoParams.vertoBestFrameRate, this.options.screenShare) {
                        if (!this.options.useCamera && navigator.mozGetUserMedia) {
                            var c = window.confirm('Do you want to share an application window?  If not you can share an entire screen.')
                            r = {
                                width: {
                                    min: this.options.videoParams.minWidth,
                                    max: this.options.videoParams.maxWidth,
                                    ideal: this.options.videoParams.idealWidth
                                },
                                height: {
                                    min: this.options.videoParams.minHeight,
                                    max: this.options.videoParams.maxHeight,
                                    ideal: this.options.videoParams.idealHeight
                                },
                                mediaSource: c ? 'window' : 'screen'
                            }
                        } else {
                            var l = []
                            this.options.useCamera && l.push({
                                sourceId: this.options.useCamera
                            }), a && (l.push({
                                minFrameRate: a
                            }), l.push({
                                maxFrameRate: a
                            })), r = {
                                mandatory: this.options.videoParams,
                                optional: l
                            }
                        }
                    } else {
                        r = {
                            width: {
                                min: this.options.videoParams.minWidth,
                                max: this.options.videoParams.maxWidth,
                                ideal: this.options.videoParams.idealWidth
                            },
                            height: {
                                min: this.options.videoParams.minHeight,
                                max: this.options.videoParams.maxHeight,
                                ideal: this.options.videoParams.idealHeight
                            }
                        }, console.log('options', this.options)
                        var u = this.options.useVideo
                        u && this.options.useCamera && this.options.useCamera !== 'none' ? (this.options.useCamera !== 'any' && (r = at(this.options.useCamera, r)), r.frameRate = {
                            ideal: a,
                            min: i,
                            max: s
                        }) : (console.log('Camera Disabled'), r = !1, u = !1)
                    }
                    return {
                        audio: e,
                        video: r,
                        useVideo: u
                    }
                }
            }, {
                key: 'createAnswer',
                value: function(e) {
                    var t = this

                    function n(e) {
                        t.localStream = e, Ze({
                            type: t.type,
                            attachStream: t.localStream,
                            verto_rtc: t,
                            onICE: function(e) {
                                return qe(t, e)
                            },
                            onICEComplete: function() {
                                return Ke(t)
                            },
                            onRemoteStream: function(e) {
                                return $e(t, e)
                            },
                            onICESDP: function(e) {
                                return Ye(t, e)
                            },
                            onChannelError: function(e) {
                                return Xe(t, e)
                            },
                            constraints: t.constraints,
                            iceServers: t.options.iceServers,
                            offerSDP: {
                                type: 'offer',
                                sdp: t.remoteSDP
                            },
                            turnServer: t.options.turnServer
                        }).then(function(e) {
                            t.peer = e
                        }), ze(t, e)
                    }
                    t.type = 'answer', t.remoteSDP = e.sdp, console.debug('inbound sdp: ', e.sdp)
                    var o = this.getMediaParams()
                    console.log('Audio constraints', o.audio), console.log('Video constraints', o.video), t.options.useStream ? (t.options.useVideo && (t.options.localVideoStream = t.options.useStream, t.options.localVideo && nt(t.options, t.options.useStream)), n(t.options.useStream)) : it({
                        constraints: {
                            audio: o.audio,
                            video: o.video
                        },
                        screen: t.options.screenShare,
                        video: o.useVideo,
                        useCameraLabel: t.options.useCameraLabel,
                        useMicLabel: t.options.useMicLabel,
                        onsuccess: n,
                        onerror: function(e) {
                            He(t, e)
                        }
                    })
                }
            }, {
                key: 'createOffer',
                value: function(e) {
                    var t = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : function() {}
                    var n = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : function() {}
                    var o = this

                    function r(e) {
                        o.localStream = e, Ze({
                            type: o.type,
                            attachStream: o.localStream,
                            verto_rtc: o,
                            onICE: function(e) {
                                return qe(o, e)
                            },
                            onICEComplete: function() {
                                return Ke(o)
                            },
                            onRemoteStream: function(e) {
                                return $e(o, e)
                            },
                            onOfferSDP: function(e) {
                                return Qe(o, e)
                            },
                            onICESDP: function(e) {
                                return Ye(o, e)
                            },
                            onChannelError: function(e) {
                                return Xe(o, e)
                            },
                            onLocalStreamInactive: function() {
                                var e
                                (e = o.options.callbacks.onLocalStreamInactive) === null || void 0 === e || e.call()
                            },
                            constraints: o.constraints,
                            iceServers: o.options.iceServers,
                            offerSDP: {
                                type: 'offer',
                                sdp: o.remoteSDP
                            },
                            turnServer: o.options.turnServer,
                            videoBandwidth: o.options.videoBandwidth
                        }).then(function(e) {
                            o.peer = e
                        }), t(), ze(o, e)
                    }
                    o.type = 'offer'
                    var a = this.getMediaParams()
                    console.log('Offer Audio constraints', a.audio), console.log('Offer Video constraints', a.video), o.options.useVideo && o.options.localVideo && o.options.localVideoStream && !o.options.useStream && it({
                        constraints: {
                            audio: !1,
                            video: {
                                deviceId: e.useCamera
                            }
                        },
                        localVideo: o.options.localVideo,
                        useCameraLabel: o.options.useCameraLabel,
                        useMicLabel: o.options.useMicLabel,
                        onsuccess: function(e) {
                            o.options.localVideoStream = e, t(), console.log('local video ready')
                        },
                        onerror: function(e) {
                            n(), console.error('local video error!', e)
                        }
                    }), o.options.useStream ? (o.options.useVideo && (o.options.localVideoStream = o.options.useStream, o.options.localVideo && nt(o.options, o.options.useStream)), r(o.options.useStream)) : it({
                        constraints: {
                            audio: a.audio,
                            video: a.video
                        },
                        video: a.useVideo,
                        useCameraLabel: o.options.useCameraLabel,
                        useMicLabel: o.options.useMicLabel,
                        onsuccess: r,
                        onerror: function(e) {
                            n(), He(o, e)
                        }
                    })
                }
            }, {
                key: 'getScreenShareMedia',
                value: (n = s(v().mark(function e(t) {
                    var n; var o; var r; var a; var i; var s; var l; var u = this
                    return v().wrap(function(e) {
                        for (;;) {
                            switch (e.prev = e.next) {
                                case 0:
                                    return t = t || {}, n = this.getAudioParams(), o = {
                                        width: {
                                            ideal: 1280,
                                            max: 1280
                                        },
                                        height: {
                                            ideal: 720,
                                            max: 720
                                        },
                                        frameRate: {
                                            ideal: 15,
                                            max: 20
                                        }
                                    }, t.video && c(t.video) === 'object' && (o = Object.assign(o, t.video)), r = this.options.useVideo, a = {
                                        audio: n,
                                        video: o,
                                        useVideo: r
                                    }, console.log('Audio constraints', a.audio), console.log('Video constraints', a.video), e.next = 10, navigator.mediaDevices.getDisplayMedia({
                                        video: a.video,
                                        audio: !1
                                    })
                                case 10:
                                    return (i = e.sent).oninactive = function() {
                                        var e
                                        (e = u.options.callbacks.onScreenShareInactive) === null || void 0 === e || e.call()
                                    }, e.next = 14, navigator.mediaDevices.getUserMedia({
                                        video: !1,
                                        audio: a.audio
                                    })
                                case 14:
                                    return s = e.sent, (l = new MediaStream()).addTrack(i.getVideoTracks()[0]), l.addTrack(s.getAudioTracks()[0]), e.abrupt('return', l)
                                case 19:
                                case 'end':
                                    return e.stop()
                            }
                        }
                    }, e, this)
                })), function(e) {
                    return n.apply(this, arguments)
                })
            }, {
                key: 'createScreenShareOffer',
                value: (t = s(v().mark(function e(t) {
                    var n, o, r, a, i, c, l, u, d, p, h
                    return v().wrap(function(e) {
                        for (;;) {
                            switch (e.prev = e.next) {
                                case 0:
                                    if (a = function(e) {
                                        He(n, e)
                                    }, r = function() {
                                        return r = s(v().mark(function e(t) {
                                            return v().wrap(function(e) {
                                                for (;;) {
                                                    switch (e.prev = e.next) {
                                                        case 0:
                                                            return n.localStream = t, screen && (n.constraints.offerToReceiveVideo = !0, n.constraints.offerToReceiveAudio = !0, n.constraints.offerToSendAudio = !0), ze(n, t), e.next = 5, Ze({
                                                                type: n.type,
                                                                attachStream: n.localStream,
                                                                screen,
                                                                verto_rtc: n,
                                                                onICE: function(e) {
                                                                    return qe(n, e)
                                                                },
                                                                onICEComplete: function() {
                                                                    return Ke(n)
                                                                },
                                                                onRemoteStream: function(e) {
                                                                    return $e(n, e)
                                                                },
                                                                onOfferSDP: function(e) {
                                                                    return Qe(n, e)
                                                                },
                                                                onICESDP: function(e) {
                                                                    return Ye(n, e)
                                                                },
                                                                onChannelError: function(e) {
                                                                    return Xe(n, e)
                                                                },
                                                                onLocalStreamInactive: function() {
                                                                    var e, t
                                                                    (e = n.options.callbacks.onLocalStreamInactive) === null || void 0 === e || e.call(), screen && ((t = n.options.callbacks.onScreenShareInactive) === null || void 0 === t || t.call())
                                                                },
                                                                constraints: n.constraints,
                                                                iceServers: n.options.iceServers,
                                                                offerSDP: {
                                                                    type: 'offer',
                                                                    sdp: n.remoteSDP
                                                                },
                                                                turnServer: n.options.turnServer
                                                            })
                                                        case 5:
                                                            n.peer = e.sent
                                                        case 6:
                                                        case 'end':
                                                            return e.stop()
                                                    }
                                                }
                                            }, e)
                                        })), r.apply(this, arguments)
                                    }, o = function(e) {
                                        return r.apply(this, arguments)
                                    }, (n = this).type = 'offer', !t.stream) {
                                        e.next = 11
                                        break
                                    }
                                    return console.log('use already stream'), n.options.useVideo && n.options.localVideo ? it({
                                        constraints: {
                                            audio: !1,
                                            video: {
                                                width: {
                                                    min: this.options.videoParams.minWidth,
                                                    max: this.options.videoParams.maxWidth,
                                                    ideal: this.options.videoParams.idealWidth
                                                },
                                                height: {
                                                    min: this.options.videoParams.minHeight,
                                                    max: this.options.videoParams.maxHeight,
                                                    ideal: this.options.videoParams.idealHeight
                                                }
                                            }
                                        },
                                        localVideo: n.options.localVideo,
                                        useCameraLabel: n.options.useCameraLabel,
                                        useMicLabel: n.options.useMicLabel,
                                        onsuccess: function(e) {
                                            n.options.localVideoStream = e, nt(n.options, e), console.log('local video ready')
                                        },
                                        onerror: function(e) {
                                            console.error('local video error!', e)
                                        }
                                    }) : console.log('no need local Stream..........'), e.next = 10, o(t.stream)
                                case 10:
                                    return e.abrupt('return')
                                case 11:
                                    if (i = this.getAudioParams(), c = {
                                        width: {
                                            ideal: 1280,
                                            max: 1280
                                        },
                                        height: {
                                            ideal: 720,
                                            max: 720
                                        },
                                        frameRate: {
                                            ideal: 15,
                                            max: 20
                                        }
                                    }, l = this.options.useVideo, u = {
                                        audio: i,
                                        video: c,
                                        useVideo: l
                                    }, console.log('Audio constraints', u.audio), console.log('Video constraints', u.video), n.options.useVideo && n.options.localVideo && n.options.localVideoStream && !n.options.useStream && it({
                                        constraints: {
                                            audio: !1,
                                            video: {
                                                deviceId: t.useCamera
                                            }
                                        },
                                        localVideo: n.options.localVideo,
                                        useCameraLabel: n.options.useCameraLabel,
                                        useMicLabel: n.options.useMicLabel,
                                        onsuccess: function(e) {
                                            n.options.localVideoStream = e, console.log('local video ready')
                                        },
                                        onerror: function(e) {
                                            console.error('local video error!', e)
                                        }
                                    }), !n.options.useStream) {
                                        e.next = 23
                                        break
                                    }
                                    n.options.useVideo && (n.options.localVideoStream = n.options.useStream, n.options.localVideo && nt(n.options, n.options.useStream)), o(n.options.useStream), e.next = 43
                                    break
                                case 23:
                                    if (navigator.mediaDevices.getDisplayMedia) {
                                        e.next = 26
                                        break
                                    }
                                    return a('getDisplayMedia not supported'), e.abrupt('return')
                                case 26:
                                    return e.prev = 26, e.next = 29, navigator.mediaDevices.getDisplayMedia({
                                        video: u.video,
                                        audio: !1
                                    })
                                case 29:
                                    return d = e.sent, e.next = 32, navigator.mediaDevices.getUserMedia({
                                        video: !1,
                                        audio: u.audio
                                    })
                                case 32:
                                    p = e.sent, (h = new MediaStream()).addTrack(d.getVideoTracks()[0]), h.addTrack(p.getAudioTracks()[0]), o(h), e.next = 43
                                    break
                                case 39:
                                    throw e.prev = 39, e.t0 = e.catch(26), a(e.t0), e.t0
                                case 43:
                                case 'end':
                                    return e.stop()
                            }
                        }
                    }, e, this, [
                        [26, 39]
                    ])
                })), function(e) {
                    return t.apply(this, arguments)
                })
            }, {
                key: 'getVideoElement',
                value: function() {
                    return this.options.useVideo && typeof this.options.useVideo === 'function' ? this.options.useVideo() : this.options.useVideo
                }
            }, {
                key: 'getAudioElement',
                value: function() {
                    return typeof this.options.useAudio === 'function' ? this.options.useAudio() : this.options.useAudio
                }
            }, {
                key: 'getLocalVideoElement',
                value: function() {
                    return typeof this.options.localVideo === 'function' ? this.options.localVideo() : this.options.localVideo
                }
            }, {
                key: 'stopRinger',
                value: function(e) {
                    e && (typeof e.pause === 'function' ? (e.pause(), e.currentTime = 0) : typeof e.stop === 'function' ? e.stop() : e.active && e.getTracks().forEach(function(e) {
                        e.stop()
                    }))
                }
            }, {
                key: 'call',
                value: function(e, t) {
                    var n = this
                    var o = !1

                    function r(r) {
                        n.localStream = r, o && (n.constraints.offerToReceiveVideo = !1, n.constraints.offerToReceiveAudio = !1, n.constraints.offerToSendAudio = !1), Ze({
                            type: n.type,
                            attachStream: n.localStream,
                            screen: o,
                            verto_rtc: n,
                            onICE: function(e) {
                                return qe(n, e)
                            },
                            onICEComplete: function() {
                                return Ke(n)
                            },
                            onRemoteStream: o ? function() {} : function(e) {
                                return $e(n, e)
                            },
                            onOfferSDP: function(e) {
                                return Qe(n, e)
                            },
                            onICESDP: function(e) {
                                return Ye(n, e)
                            },
                            onChannelError: function(e) {
                                return Xe(n, e)
                            },
                            onLocalStreamInactive: function() {
                                var e, t
                                (e = n.options.callbacks.onLocalStreamInactive) === null || void 0 === e || e.call(), o && ((t = n.options.callbacks.onScreenShareInactive) === null || void 0 === t || t.call())
                            },
                            constraints: n.constraints,
                            iceServers: n.options.iceServers,
                            turnServer: n.options.turnServer,
                            videoBandwidth: n.options.videoBandwidth
                        }).then(function(t) {
                            n.peer = t, e && e(n)
                        }).catch(function(e) {
                            t && t(e)
                        }), ze(n, r)
                    }
                    n.type = 'offer', n.options.videoParams && n.options.screenShare && (o = !0)
                    var a = this.getMediaParams()
                    console.log('Call Audio constraints', a.audio), console.log('Call Video constraints', a.video), n.options.useStream ? (n.options.useVideo && (n.options.localVideoStream = n.options.useStream, n.options.localVideo && nt(n.options, n.options.useStream)), r(n.options.useStream)) : a.audio || a.video ? it({
                        constraints: {
                            audio: a.audio,
                            video: a.video
                        },
                        video: a.useVideo,
                        onsuccess: r,
                        onerror: function(e) {
                            t && t(e), He(n, e)
                        },
                        useCameraLabel: n.options.useCameraLabel,
                        useMicLabel: n.options.useMicLabel,
                        screen: o
                    }) : r(null)
                }
            }, {
                key: 'checkPerms',
                value: function(t, n, o) {
                    it({
                        constraints: {
                            audio: n,
                            video: o
                        },
                        onsuccess: function(e) {
                            e.getTracks().forEach(function(e) {
                                e.stop()
                            }), console.info('media perm init complete'), t && setTimeout(t, 100, !0)
                        },
                        onerror: function() {
                            if (o && n) return console.error('error, retesting with audio params only'), e.checkPerms(t, n, !1)
                            console.error('media perm init error'), t && t(!1)
                        }
                    })
                }
            }, {
                key: 'getMediaHandle',
                value: function() {
                    var e = this
                    return e.peer ? {
                        senders: e.peer.getSenders(),
                        receivers: e.peer.getReceivers()
                    } : {
                        senders: [],
                        receivers: []
                    }
                }
            }, {
                key: 'onMediaTagUpdate',
                value: function() {
                    var e = this.getAudioElement()
                    e && this.remoteStream ? (console.log('onMediaTagUpdate', this.remoteStream), e.srcObject = this.remoteStream, e.autoplay = !0, Ue && Be && e.play()) : console.warn('onMediaTagUpdate', 'element not found')
                    var t = this.getLocalVideoElement()
                    t && this.localStream ? (console.log('onMediaTagUpdate localStream ', this.localStream), t.srcObject = this.localStream, t.autoplay = !0, Ue && Be && t.play()) : console.warn('onMediaTagUpdate localStream', t ? 'no localStream' : 'element not found')
                }
            }], [{
                key: 'resSupported',
                value: function(t, n) {
                    for (var o in e.validRes) { if (e.validRes[o][0] === t && e.validRes[o][1] === n) return !0 }
                    return !1
                }
            }, {
                key: 'bestResSupported',
                value: function() {
                    var t = 0
                    var n = 0
                    for (var o in e.validRes) e.validRes[o][0] >= t && e.validRes[o][1] >= n && (t = e.validRes[o][0], n = e.validRes[o][1])
                    return [t, n]
                }
            }, {
                key: 'getValidRes',
                value: function(t, n, o) {
                    var r = localStorage.getItem('res_' + t)
                    if (r) {
                        var a = JSON.parse(r)
                        return a ? (e.validRes = a.validRes, console.log('CACHED RES FOR CAM ' + t, a)) : (o && o(new Error('INVALID CACHE')), console.error('INVALID CACHE')), n ? n(a) : null
                    }
                    e.validRes = [], ct = 0, e.checkRes(t, n)
                }
            }, {
                key: 'toggleLocalVideo',
                value: function(e, t, n) {
                    var o = document.getElementById(e)
                    if (t !== 'off' && o.style.display !== 'block') {
                        t.videoDevice && t.videoDevice !== 'any' && (t = at(t.videoDevice, t)), it({
                            constraints: {
                                audio: !1,
                                video: t
                            },
                            useCameraLabel: t.useCameraLabel,
                            onsuccess: function(e) {
                                console.log('local video ready'), nt({
                                    localVideo: o
                                }, e)
                            },
                            onerror: function(e) {
                                console.error('local video error!', e), typeof n === 'function' && n(e)
                            }
                        })
                    } else {
                        if (o.srcObject) {
                            var r = o.srcObject
                            if (typeof r.stop === 'function') r.stop()
                            else if (r.active) {
                                var a = r.getTracks()
                                console.log('tracks', a), a.forEach(function(e) {
                                    console.log(e), e.stop()
                                })
                            }
                        }
                        ot(o)
                    }
                }
            }, {
                key: 'checkRes',
                value: function(t, n) {
                    if (ct >= st.length) {
                        var o = {
                            validRes: e.validRes,
                            bestResSupported: e.bestResSupported()
                        }
                        return localStorage.setItem('res_' + t, JSON.stringify(o)), n ? n(o) : void 0
                    }
                    var r = st[ct][0]
                    var a = st[ct][1]
                    ct++, it({
                        constraints: {
                            audio: lt++ == 0,
                            video: {
                                width: {
                                    exact: r
                                },
                                height: {
                                    exact: a
                                }
                            }
                        },
                        onsuccess: function(o) {
                            o.getTracks().forEach(function(e) {
                                e.stop()
                            }), console.info(r + 'x' + a + ' supported.'), e.validRes.push([r, a]), e.checkRes(t, n)
                        },
                        onerror: function() {
                            console.warn(r + 'x' + a + ' not supported.'), e.checkRes(t, n)
                        }
                    })
                }
            }]), e
        }())
        const dt = ut
        var pt = f(function e(t, n) {
            p(this, e), this.lost = t, this.recv = n, this.ts = Date.now()
        })
        var ht = (function() {
            function e() {
                p(this, e), this.total_lost = 0, this.total_recv = 0, this.total_lostrate = 0, this.datas = []
            }
            return f(e, [{
                key: 'addPacketInfo',
                value: function(e, t) {
                    this.total_lost += e, this.total_recv += t, this.total_lostrate = this.total_lost / (this.total_lost + this.total_recv), this.datas.push(new pt(e, t))
                    var n = Date.now()
                    this.datas = this.datas.filter(function(e) {
                        return n - e.ts < 61e3
                    })
                }
            }, {
                key: 'last_min_lostrate',
                get: function() {
                    var e = Date.now()
                    var t = this.datas.filter(function(t) {
                        return e - t.ts < 6e4
                    })
                    var n = t.reduce(function(e, t) {
                        return e + t.lost
                    }, 0)
                    return n / (n + t.reduce(function(e, t) {
                        return e + t.recv
                    }, 0)) || 0
                }
            }, {
                key: 'last_min_lost',
                get: function() {
                    var e = Date.now()
                    return this.datas.filter(function(t) {
                        return e - t.ts < 6e4
                    }).reduce(function(e, t) {
                        return e + t.lost
                    }, 0)
                }
            }, {
                key: 'last_min_recv',
                get: function() {
                    var e = Date.now()
                    return this.datas.filter(function(t) {
                        return e - t.ts < 6e4
                    }).reduce(function(e, t) {
                        return e + t.recv
                    }, 0)
                }
            }]), e
        }())
        var ft = (function() {
            function e(t, n, o) {
                p(this, e)
                var r = this
                if (r.params = Object.assign({
                    useVideo: n.options.useVideo,
                    useStereo: n.options.useStereo,
                    screenShare: !1,
                    useCamera: !o.screenShare && n.options.deviceParams.useCamera,
                    useCameraLabel: o.screenShare ? void 0 : n.options.deviceParams.useCameraLabel,
                    useMic: n.options.deviceParams.useMic,
                    useMicLabel: n.options.deviceParams.useMicLabel,
                    useSpeak: n.options.deviceParams.useSpeak,
                    tag: n.options.tag,
                    localTag: n.options.localTag,
                    login: n.options.login,
                    videoParams: n.options.videoParams,
                    beautify: n.options.beautify,
                    updateMediaCallback: n.options.updateMediaCallback
                }, o), this.videoStream = null, this.verto = n, this.direction = t, this.lastState = null, this.state = r.lastState = Dt.enum.state.new, this._callbacks = null, this.callbacks = n.callbacks, this.answered = !1, this.attach = o.attach || !1, this.screenShare = o.screenShare || !1, this.useCamera = r.params.useCamera, this.useCameraLabel = r.params.useCameraLabel, this.useMic = r.params.useMic, this.useMicLabel = r.params.useMicLabel, this.useSpeak = r.params.useSpeak, this.rtc = null, this.cause = '', this.ringerTimer = null, r.params.callID ? r.callID = r.params.callID : r.callID = r.params.callID = n.generateGUID(), r.params.tag) {
                    if (typeof r.params.tag === 'function') {
                        var a = function() {
                            var e = r.params.tag()
                            return console.log('get tag', e), e
                        }
                        this.audioStream = a, this.params.useVideo && (this.videoStream = a)
                    } else console.error('tag id', r.params.tag), this.audioStream = document.getElementById(r.params.tag), this.audioStream || console.error('tag id not found', r.params.tag), this.params.useVideo && (this.videoStream = this.audioStream)
                } else console.error('no tag')
                if (r.params.localTag) {
                    var i = r.params.localTag
                    typeof i === 'function' ? this.localVideo = i : r.localVideo = document.getElementById(r.params.localTag)
                }
                r.verto.dialogs[r.callID] = r
                var s = {}
                r.direction === Dt.enum.direction.inbound ? (r.params.display_direction === 'outbound' ? (r.params.remote_caller_id_name = r.params.caller_id_name, r.params.remote_caller_id_number = r.params.caller_id_number) : (r.params.remote_caller_id_name = r.params.callee_id_name, r.params.remote_caller_id_number = r.params.callee_id_number), r.params.remote_caller_id_name || (r.params.remote_caller_id_name = 'Nobody'), r.params.remote_caller_id_number || (r.params.remote_caller_id_number = 'UNKNOWN'), s.onMessage = function(e, t) {
                    console.debug(t)
                }, s.onAnswerSDP = function(e, t) {
                    console.error('answer sdp', t)
                }) : (r.params.remote_caller_id_name = 'Outbound Call', r.params.remote_caller_id_number = r.params.destination_number), s.onICESDP = function(e) {
                    if (r.direction === Dt.enum.direction.inbound ? console.log('SEND ' + e.type + ' SDP', e.mediaData.SDP) : console.log('RECV ' + e.type + ' SDP', e.mediaData.SDP), r.params.update_media && r.state === Dt.enum.state.requesting) {
                        delete r.params.update_media
                        var t = e.mediaData.SDP
                        return t.indexOf('m=video') <= 0 && (t += 'm=video 0 RTP/AVP 19\r\n'), e.mediaData.SDP = t, void r.sendMethod('verto.modify', {
                            sdp: e.mediaData.SDP,
                            action: 'updateMedia'
                        })
                    }
                    r.state !== Dt.enum.state.requesting && r.state !== Dt.enum.state.answering && r.state !== Dt.enum.state.active && (e.type !== 'offer' || r.params.update_media ? (r.setState(Dt.enum.state.answering), r.sendMethod(r.attach ? 'verto.attach' : 'verto.answer', {
                        sdp: r.rtc.mediaData.SDP
                    })) : r.state === Dt.enum.state.active ? (r.setState(Dt.enum.state.requesting), r.sendMethod('verto.attach', {
                        sdp: e.mediaData.SDP
                    })) : (r.setState(Dt.enum.state.requesting), r.sendMethod('verto.invite', {
                        sdp: e.mediaData.SDP
                    })))
                }, s.onICE = function(e) {
                    e.type !== 'offer' || console.log('offer', e.mediaData.candidate)
                }, s.onStream = function(e, t) {
                    r.callbacks.permissionCallback && typeof r.callbacks.permissionCallback.onGranted === 'function' ? r.callbacks.permissionCallback.onGranted(t) : r.verto.options.permissionCallback && typeof r.verto.options.permissionCallback.onGranted === 'function' && r.verto.options.permissionCallback.onGranted(t), console.log('stream started')
                }, s.onRemoteStream = function(e, t) {
                    typeof r.callbacks.onRemoteStream === 'function' && r.callbacks.onRemoteStream(t, r), console.log('remote stream started')
                }, s.onError = function(e) {
                    r.callbacks.permissionCallback && typeof r.callbacks.permissionCallback.onDenied === 'function' ? r.callbacks.permissionCallback.onDenied(e) : r.verto.options.permissionCallback && typeof r.verto.options.permissionCallback.onDenied === 'function' && r.verto.options.permissionCallback.onDenied(e), console.error('ERROR:', e), r.hangup({
                        cause: 'Device or Permission Error'
                    })
                }, this.onLocalStreamInactive = function() {
                    r.params.onLocalStreamInactive && r.params.onLocalStreamInactive(r), r.callbacks.onLocalStreamInactive && r.callbacks.onLocalStreamInactive(r)
                }, this.onScreenShareInactive = function() {
                    r.params.onScreenShareInactive && r.params.onScreenShareInactive(r), r.callbacks.onScreenShareInactive && r.callbacks.onScreenShareInactive(r)
                }, s.onLocalStreamInactive = function() {
                    r.onLocalStreamInactive()
                }, s.onScreenShareInactive = function() {
                    r.onScreenShareInactive()
                }, r.rtc = new dt({
                    callbacks: s,
                    localVideo: r.screenShare ? null : r.localVideo,
                    useVideo: r.params.useVideo ? r.videoStream : null,
                    useAudio: r.audioStream,
                    useStereo: r.params.useStereo || !1,
                    videoParams: r.params.videoParams || {},
                    audioParams: n.options.audioParams || {},
                    iceServers: n.options.iceServers,
                    screenShare: r.screenShare,
                    useCamera: r.useCamera,
                    useCameraLabel: r.useCameraLabel,
                    useMic: r.useMic,
                    useMicLabel: r.useMicLabel,
                    useSpeak: r.useSpeak,
                    turnServer: n.options.turnServer,
                    useStream: r.params.useStream,
                    videoBandwidth: r.params.videoBandwidth
                }), r.direction === Dt.enum.direction.inbound && (r.attach ? r.answer() : r.ring())
                var c = {
                    audio: new ht(),
                    video: new ht()
                }
                this.rtc_stats = c
            }
            var t, n, o, r, a, i
            return f(e, [{
                key: 'callbacks',
                get: function() {
                    return this._callbacks
                },
                set: function(e) {
                    window.verto_log_level && window.verto_log_level > 5 && console.trace('set verto dialog callbacks to ', e), this._callbacks = e
                }
            }, {
                key: 'stopWebRTCAnalyze',
                value: (i = s(v().mark(function e() {
                    return v().wrap(function(e) {
                        for (;;) {
                            switch (e.prev = e.next) {
                                case 0:
                                    this.anahandle && (clearInterval(this.anahandle), console.log('clear analyze'), this.anahandle = null)
                                case 1:
                                case 'end':
                                    return e.stop()
                            }
                        }
                    }, e, this)
                })), function() {
                    return i.apply(this, arguments)
                })
            }, {
                key: 'startWebRTCAnalyze',
                value: (a = s(v().mark(function e(t) {
                    var n; var o; var r = this
                    var a = arguments
                    return v().wrap(function(e) {
                        for (;;) {
                            switch (e.prev = e.next) {
                                case 0:
                                    n = a.length > 1 && void 0 !== a[1] ? a[1] : 1e3, this.anahandle ? (clearInterval(this.anahandle), console.log('clear analyze'), this.anahandle = null) : console.log('start analyze'), o = {
                                        audio: new ht(),
                                        video: new ht()
                                    }, this.rtc_stats = o, this.anahandle = setInterval(s(v().mark(function e() {
                                        var n
                                        return v().wrap(function(e) {
                                            for (;;) {
                                                switch (e.prev = e.next) {
                                                    case 0:
                                                        return e.next = 2, r.getStats()
                                                    case 2:
                                                        if (n = e.sent) {
                                                            e.next = 5
                                                            break
                                                        }
                                                        return e.abrupt('return')
                                                    case 5:
                                                        n.forEach(function(e) {
                                                            if (e.type === 'inbound-rtp') {
                                                                var t = parseInt(e.packetsLost)
                                                                var n = parseInt(e.packetsReceived)
                                                                e.kind === 'audio' ? r.rtc_stats.audio.addPacketInfo(t, n) : e.kind === 'video' && r.rtc_stats.video.addPacketInfo(t, n)
                                                            }
                                                        }), t && t(r)
                                                    case 7:
                                                    case 'end':
                                                        return e.stop()
                                                }
                                            }
                                        }, e)
                                    })), n)
                                case 5:
                                case 'end':
                                    return e.stop()
                            }
                        }
                    }, e, this)
                })), function(e) {
                    return a.apply(this, arguments)
                })
            }, {
                key: 'invite',
                value: function(e, t) {
                    this.rtc.call(e, t)
                }
            }, {
                key: 'sendMethod',
                value: function(e, t, n, o) {
                    var r = this
                    for (var a in t.dialogParams = {}, r.node_uuid && (t.node_uuid = r.node_uuid), r.cause && (t.cause = r.cause), r.params) a === 'sdp' && e !== 'verto.invite' && e !== 'verto.attach' || t.noDialogParams && a !== 'callID' || (t.dialogParams[a] = r.params[a])
                    delete t.noDialogParams, r.verto.call(e, t, function(t) {
                        r.processReply(e, !0, t), n && n(e, t)
                    }, function(t) {
                        r.processReply(e, !1, t), o && o(e, t)
                    })
                }
            }, {
                key: 'getAudioStreamElement',
                value: function() {
                    return typeof this.audioStream === 'function' ? this.audioStream() : this.audioStream
                }
            }, {
                key: 'getVideoStreamElement',
                value: function() {
                    return typeof this.videoStream === 'function' ? this.videoStream() : this.videoStream
                }
            }, {
                key: 'setAudioPlaybackDevice',
                value: function(e, t, n) {
                    var o = this
                    var r = this.getAudioStreamElement()
                    if (void 0 !== r.sinkId) {
                        var a; var i; var s = o.find_audioOutDevice(e)
                        s ? (a = s.label, i = s.id) : (a = e, i = e), console.info('Dialog: ' + o.callID + ' Setting speaker:', r, a), r.setSinkId(i).then(function() {
                            console.log('Dialog: ' + o.callID + ' Success, audio output device attached: ' + i), t && t(!0, a, n)
                        }).catch(function(e) {
                            var r = e
                            e.name === 'SecurityError' && (r = 'Dialog: ' + o.callID + ' You need to use HTTPS for selecting audio output device: ' + e), t && t(!1, null, n), console.error(r)
                        })
                    } else console.warn('Dialog: ' + o.callID + ' Browser does not support output device selection.'), t && t(!1, null, n)
                }
            }, {
                key: 'setState',
                value: function(e) {
                    var t = this
                    if (t.state === Dt.enum.state.ringing && t.stopRinging(), t.state === e || !t.checkStateChange(t.state, e)) return console.error('Dialog ' + t.callID + ': INVALID state change from ' + t.state.name + ' to ' + e.name), console.error('INVALID failed, hangup\n'), t.hangup(), !1
                    switch (console.log('Dialog ' + t.callID + ': state change from ' + t.state.name + ' to ' + e.name), t.lastState = t.state, t.state = e, console.info('dialog.state:' + e), t.callbacks.onDialogState ? t.callbacks.onDialogState(this) : (console.error('dialog callbacks is null'), console.log(t.callbacks)), t.state) {
                        case Dt.enum.state.early:
                        case Dt.enum.state.active:
                            var n = t.useSpeak
                            console.info('Using Speaker: ', n), n && n !== 'any' && n !== 'none' && setTimeout(function() {
                                t.setAudioPlaybackDevice(n)
                            }, 500), t.state === Dt.enum.state.active && t.callbacks.onDialogActiveState && t.callbacks.onDialogActiveState(t)
                            break
                        case Dt.enum.state.trying:
                            setTimeout(function() {
                                t.state === Dt.enum.state.trying && t.setState(Dt.enum.state.hangup)
                            }, 3e4)
                            break
                        case Dt.enum.state.purge:
                            t.setState(Dt.enum.state.destroy)
                            break
                        case Dt.enum.state.hangup:
                            t.lastState.val >= Dt.enum.state.requesting.val && t.lastState.val < Dt.enum.state.hangup.val && (console.info('verto bye>>>>>'), t.sendMethod('verto.bye', {})), t.setState(Dt.enum.state.destroy)
                            break
                        case Dt.enum.state.destroy:
                            t.verto.options.tag, this.stopWebRTCAnalyze(), t.params.screenShare || t.resetRinger(), delete t.verto.dialogs[t.callID], t.rtc.stop(), localStorage.removeItem('phone.isVidoe')
                    }
                    return !0
                }
            }, {
                key: 'processReply',
                value: function(e, t, n) {
                    var o = this
                    switch (console.log('Response: ' + e + ' State:' + o.state.name, t, n), e) {
                        case 'verto.answer':
                        case 'verto.attach':
                            t ? o.setState(Dt.enum.state.active) : (console.info('verto.attach failed, hangup'), o.hangup())
                            break
                        case 'verto.invite':
                            t ? o.setState(Dt.enum.state.trying) : o.setState(Dt.enum.state.destroy)
                            break
                        case 'verto.bye':
                            o.hangup()
                            break
                        case 'verto.bridge':
                            console.log('verto bridge!!!'), o.handleBridge(n.vertoBridgeGuest)
                            break
                        case 'verto.modify':
                            if (n.action === 'updateMedia' && n.sdp) {
                                var r = n.sdp
                                var a = this.answerSdpPreHandle(n.sdp)
                                r != a ? (console.log('RECV answer SDP', n.sdp), console.log('Reverse answer SDP', a)) : console.log('RECV answer SDP', n.sdp)
                                var i = !1
                                o.rtc.answer(a, function() {
                                    console.debug('Dialog================== ' + o.callID + 'Establishing reinvite media'), o.params.update_media = !1, o.rtc.attach = !1, o.setState(Dt.enum.state.active), o.params.updateMediaCallback ? (i = !0, a.indexOf('m=video') > -1 ? (console.log('upgrade to video'), a.indexOf('m=video 0') > -1 ? (o.videoStream = null, o.params.updateMediaCallback('video', 'failed')) : o.params.updateMediaCallback('video', 'success')) : (console.log('downgrade to audio'), o.params.updateMediaCallback('audio', 'success'))) : console.error('dialog params updateMediaCallback is null\n'), !i && o.verto.options.updateMediaCallback && (a.indexOf('m=video') > -1 ? (console.log('upgrade to video'), a.indexOf('m=video 0') > -1 ? (o.videoStream = null, o.verto.options.updateMediaCallback('video', 'failed')) : o.verto.options.updateMediaCallback('video', 'success')) : (console.log('downgrade to audio'), o.verto.options.updateMediaCallback('audio', 'success')))
                                }, function(e) {
                                    console.error('answer failed, hangup\n'), console.warn(e), o.hangup()
                                })
                            } else n.holdState && (n.holdState === 'held' ? o.state !== Dt.enum.state.held && o.setState(Dt.enum.state.held) : n.holdState === 'active' && o.state !== Dt.enum.state.active && o.setState(Dt.enum.state.active))
                    }
                }
            }, {
                key: 'hangup',
                value: function(e) {
                    var t = this
                    e && (e.causeCode && (t.causeCode = e.causeCode), e.cause && (t.cause = e.cause)), t.cause || t.causeCode || (t.cause = 'NORMAL_CLEARING'), console.log(t.callID + ' hangup cause ' + t.cause + '\n'), t.state.val >= Dt.enum.state.new.val && t.state.val < Dt.enum.state.hangup.val ? (console.log(t.callID + ' set hangup state\n'), t.setState(Dt.enum.state.hangup)) : t.state.val < Dt.enum.state.destroy && (console.log(t.callID + ' set destroy state\n'), t.setState(Dt.enum.state.destroy))
                }
            }, {
                key: 'hasVideo',
                value: function() {
                    if (this.rtc && this.rtc.mediaData) {
                        var e = this.rtc.mediaData.SDP
                        if (typeof e === 'string' && e.indexOf('m=video') > -1) return !(e.indexOf('m=video 0') > -1)
                    }
                    return !1
                }
            }, {
                key: 'getMediaStream',
                value: function() {
                    return this.rtc && this.rtc.remoteStream ? this.rtc.remoteStream : null
                }
            }, {
                key: 'stopRinging',
                value: function() {
                    this.verto.ringer && (this.rtc.stopRinger(this.verto.ringer), clearTimeout(this.ringerTimer))
                }
            }, {
                key: 'indicateRing',
                value: function() {
                    var e = this
                    if (e.verto.ringer) {
                        try {
                            e.verto.ringer.src = e.verto.options.ringFile, e.verto.ringer.play()
                        } catch (e) {
                            var t = e
                            console.error('Error playing ringer media:', t.stack, t.name, t.message)
                        }
                        this.ringerTimer = setTimeout(function() {
                            e.stopRinging(), e.state === Dt.enum.state.ringing && e.indicateRing()
                        }, e.verto.options.ringSleep)
                    }
                }
            }, {
                key: 'resetRinger',
                value: function() {
                    var e = this
                    e.verto.ringer && (e.verto.ringer.srcObject = null, e.stopRinging())
                }
            }, {
                key: 'ring',
                value: function() {
                    this.setState(Dt.enum.state.ringing), this.indicateRing()
                }
            }, {
                key: 'useVideo',
                value: function(e) {
                    var t = this
                    t.params.useVideo = e, t.videoStream = e ? t.audioStream : null, t.rtc.useVideo(t.videoStream, t.localVideo)
                }
            }, {
                key: 'setMute',
                value: function(e) {
                    return this.rtc.setMute(e)
                }
            }, {
                key: 'getMute',
                value: function() {
                    return this.rtc.getMute()
                }
            }, {
                key: 'setVideoMute',
                value: function(e) {
                    return this.rtc.setVideoMute(e)
                }
            }, {
                key: '$getVideoMute',
                value: function() {
                    return this.rtc.getVideoMute()
                }
            }, {
                key: 'useStereo',
                value: function(e) {
                    this.params.useStereo = e, this.rtc.useStereo(e)
                }
            }, {
                key: 'dtmf',
                value: function(e) {
                    e && this.sendMethod('verto.info', {
                        dtmf: e
                    })
                }
            }, {
                key: 'replaceVideoMediaTrack',
                value: (r = s(v().mark(function e(t, n) {
                    var o; var r; var a; var i; var s; var c = this
                    return v().wrap(function(e) {
                        for (;;) {
                            switch (e.prev = e.next) {
                                case 0:
                                    if (o = null, t !== 'screen') {
                                        e.next = 17
                                        break
                                    }
                                    if (this.screenShare = !0, n || (n = {
                                        audio: !1
                                    }), !n.stop || !this.screenShareStream) {
                                        e.next = 8
                                        break
                                    }
                                    return this.screenShareStream.getTracks().forEach(function(e) {
                                        return e.stop()
                                    }), this.screenShareStream = null, e.abrupt('return')
                                case 8:
                                    return e.next = 10, this.createMeidaStream({
                                        screen: !0,
                                        constraints: n
                                    })
                                case 10:
                                    if (o = e.sent, (r = o.getAudioTracks()).length > 0) { for (a = 0; a < r.length; a++) r[a].stop() }
                                    o.oninactive = function() {
                                        c.onScreenShareInactive()
                                    }, this.screenShareStream = o, e.next = 22
                                    break
                                case 17:
                                    if (t !== 'camera') {
                                        e.next = 22
                                        break
                                    }
                                    return this.screenShare = !1, e.next = 21, this.createMeidaStream({
                                        constraints: n
                                    })
                                case 21:
                                    o = e.sent
                                case 22:
                                    if (o) {
                                        e.next = 24
                                        break
                                    }
                                    throw new Error('no stream')
                                case 24:
                                    if (this.rtc) {
                                        e.next = 26
                                        break
                                    }
                                    throw new Error('no rtc')
                                case 26:
                                    return i = o.getVideoTracks(), (s = i[0]).addEventListener('ended', function() {
                                        console.log('track onended track id', s.id)
                                    }), window.verto_log_level && window.verto_log_level > 2 && console.log('get '.concat(screen ? 'screen' : 'camera', ' stream ok track id = ').concat(s.id)), e.next = 32, this.rtc.replaceTrack(s)
                                case 32:
                                case 'end':
                                    return e.stop()
                            }
                        }
                    }, e, this)
                })), function(e, t) {
                    return r.apply(this, arguments)
                })
            }, {
                key: 'createMeidaStream',
                value: (o = s(v().mark(function e(t) {
                    var n, o, r
                    return v().wrap(function(e) {
                        for (;;) {
                            switch (e.prev = e.next) {
                                case 0:
                                    if (n = t.screen, o = t.constraints || {}, !n) {
                                        e.next = 9
                                        break
                                    }
                                    return r = t.constraints || {}, e.next = 6, this.rtc.asyncTrustyGetUserMedia({
                                        screen: !0
                                    }, r)
                                case 6:
                                case 11:
                                    return e.abrupt('return', e.sent)
                                case 9:
                                    return e.next = 11, this.rtc.asyncTrustyGetUserMedia({}, o)
                                case 12:
                                case 'end':
                                    return e.stop()
                            }
                        }
                    }, e, this)
                })), function(e) {
                    return o.apply(this, arguments)
                })
            }, {
                key: 'getCallStats',
                value: function(e) {
                    var t = {}
                    var n = this.rtc.getMediaHandle()
                    var o = null
                    var r = null
                    var a = null
                    var i = null

                    function c(e, t) {
                        return e.substr(0, t.length) == t
                    }

                    function l(e, n, o) {
                        var r; var a; var i; var s = 0
                        var l = 0
                        e ? (o ? (t.video || (t.video = {}), n ? (t.video.send = {}, r = t.video.send) : (t.video.recv = {}, r = t.video.recv)) : (t.audio || (t.audio = {}), n ? (t.audio.send = {}, r = t.audio.send) : (t.audio.recv = {}, r = t.audio.recv)), e.forEach(function(e) {
                            console.log('s ', e.id), (c(e.id, 'RTCCodec_audio') || c(e.id, 'RTCCodec_video')) && (r.codec = e.mimeType.split('/')[1], r.payload = e.payloadType), (c(e.id, 'RTCTransport_audio') || c(e.id, 'RTCTransport_video')) && (l = n ? e.bytesSent : e.bytesReceived, r.bytes = l), (c(e.id, 'RTCRemoteInboundRtpVideoStream') || c(e.id, 'RTCRemoteInboundRtpAudioStream')) && (r.jitter = e.jitter), n || !c(e.id, 'RTCInboundRTPVideoStream') && !c(e.id, 'RTCInboundRTPAudioStream') || (a = e.packetsLost, i = e.packetsReceived + a), c(e.id, 'RTCIceCandidatePair') && (r.roundTrip = e.currentRoundTripTime), o ? (c(e.id, 'RTCIceCandidatePair') && (r.bitRate = n ? e.availableOutgoingBitrate : e.availableIncomingBitrate), (c(e.id, 'RTCOutboundRTPVideoStream') || c(e.id, 'RTCInboundRTPVideoStream')) && (r.frameWidth = e.frameWidth, r.frameHeight = e.frameHeight, r.framesPerSecond = e.framesPerSecond)) : (c(e.id, 'RTCAudioSource') || c(e.id, 'RTCInboundRTPAudioStream')) && (s = e.totalSamplesDuration)
                        }), s && (r.bitRate = l / s), i > 0 && (r.packetsLostPer = a / i)) : console.error('no stats')
                    }

                    function u() {
                        return (u = s(v().mark(function n() {
                            return v().wrap(function(n) {
                                for (;;) {
                                    switch (n.prev = n.next) {
                                        case 0:
                                            if (!o) {
                                                n.next = 5
                                                break
                                            }
                                            return n.next = 3, o.getStats()
                                        case 3:
                                            l(n.sent, !0, !1)
                                        case 5:
                                            if (!r) {
                                                n.next = 10
                                                break
                                            }
                                            return n.next = 8, r.getStats()
                                        case 8:
                                            l(n.sent, !0, !0)
                                        case 10:
                                            if (!a) {
                                                n.next = 15
                                                break
                                            }
                                            return n.next = 13, a.getStats()
                                        case 13:
                                            l(n.sent, !1, !1)
                                        case 15:
                                            if (!i) {
                                                n.next = 20
                                                break
                                            }
                                            return n.next = 18, i.getStats()
                                        case 18:
                                            l(n.sent, !1, !0)
                                        case 20:
                                            e(t), console.log('allStats', JSON.stringify(t))
                                        case 22:
                                        case 'end':
                                            return n.stop()
                                    }
                                }
                            }, n)
                        }))).apply(this, arguments)
                    }
                    console.log('handles ', n), n.senders.forEach(function(e) {
                        e.track.kind == 'audio' ? o = e : e.track.kind == 'video' && (r = e)
                    }), n.receivers.forEach(function(e) {
                        e.track.kind == 'audio' ? a = e : e.track.kind == 'video' && (i = e)
                    }),
                    (function() {
                        u.apply(this, arguments)
                    }(e))
                }
            }, {
                key: 'getStats',
                value: (n = s(v().mark(function e() {
                    return v().wrap(function(e) {
                        for (;;) {
                            switch (e.prev = e.next) {
                                case 0:
                                    if (this.rtc.peer) {
                                        e.next = 2
                                        break
                                    }
                                    return e.abrupt('return', null)
                                case 2:
                                    return e.next = 4, this.rtc.peer.peer.getStats(null)
                                case 4:
                                    return e.abrupt('return', e.sent)
                                case 5:
                                case 'end':
                                    return e.stop()
                            }
                        }
                    }, e, this)
                })), function() {
                    return n.apply(this, arguments)
                })
            }, {
                key: 'updateMedia',
                value: function(t) {
                    var n; var o = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : function() {}
                    var r = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : function() {}
                    var a = this
                    n = !a.videoStream, t.forceMedia === 'video' ? n = !0 : t.forceMedia === 'audio' && (n = !1), window.verto_log_level && window.verto_log_level > 0 && console.log('updateMedia use_video:', n)
                    var i = JSON.parse(JSON.stringify(a.params))
                    var s = a.verto
                    i.callID = a.callID, i.attach = !0, i.useVideo = !0, i.update_media = !0, t.videoParams && delete i.videoParams, t.deviceParams && (delete i.deviceParams, t.deviceParams.useCamera && (i.useCamera = t.deviceParams.useCamera), t.deviceParams.useCameraLabel && (i.useCameraLabel = t.devicePQAVAnAZarams.useCameraLabel), t.deviceParams.useMic && (i.useMic = t.deviceParams.useMic), t.deviceParams.useMicLabel && (i.useMicLabel = t.deviceParams.useMicLabel), t.deviceParams.useSpeak && (i.useSpeak = t.deviceParams.useSpeak)), delete this.verto.dialogs[a.callID], a.stopWebRTCAnalyze(), a.rtc.stop(), s.options = Object.assign(s.options, t), (a = new e(Dt.enum.direction.outbound, s, i)).setState(Dt.enum.state.requesting), a.useVideo(n), a.rtc.constraints.offerToReceiveVideo = n, a.rtc.attach = !0, a.rtc.createOffer(i, o, r)
                }
            }, {
                key: 'audioMute',
                value: function(e, t, n) {
                    var o
                    o = e == 'on' ? 'read' : 'stop', console.log('audio mute direction:' + o + '\n'), this.sendMethod('XNode.Mute', {
                        direction: o,
                        level: -1,
                        uuid: this.callID,
                        noDialogParams: !0
                    }, t, n)
                }
            }, {
                key: 'startScreenShare',
                value: (t = s(v().mark(function t(n) {
                    var o, r, a, i
                    return v().wrap(function(t) {
                        for (;;) {
                            switch (t.prev = t.next) {
                                case 0:
                                    return n = n || {}, o = this, t.prev = 2, t.next = 5, o.rtc.getScreenShareMedia(n.constraints)
                                case 5:
                                    r = t.sent, t.next = 12
                                    break
                                case 8:
                                    throw t.prev = 8, t.t0 = t.catch(2), console.error('nook', t.t0), t.t0
                                case 12:
                                    return a = Object.assign({}, this.params), i = this.verto, a.callID = this.callID, a.attach = !0, a.useVideo = !0, a.update_media = !0, a.stream = r, delete this.verto.dialogs[o.callID], o.stopWebRTCAnalyze(), o.rtc.stop(), i.options = Object.assign(i.options, n), (o = new e(Dt.enum.direction.outbound, i, a)).setState(Dt.enum.state.requesting), o.rtc.attach = !0, o.screenShare = !0, t.next = 29, o.rtc.createScreenShareOffer(a)
                                case 29:
                                case 'end':
                                    return t.stop()
                            }
                        }
                    }, t, this, [
                        [2, 8]
                    ])
                })), function(e) {
                    return t.apply(this, arguments)
                })
            }, {
                key: 'click',
                value: function(e) {
                    console.log('clicked position', e), e && this.sendMethod('verto.info', {
                        clicked: e
                    })
                }
            }, {
                key: 'beautify',
                value: function(e) {
                    console.log('send beautify', e), e && this.sendMethod('verto.info', {
                        beautify: e
                    })
                }
            }, {
                key: 'whiteboard_msg',
                value: function(e) {
                    e && this.sendMethod('verto.info', {
                        whiteboard: e
                    })
                }
            }, {
                key: 'rtt',
                value: function(e) {
                    var t = {}
                    if (!e) return !1
                    t.code = e.code, t.chars = e.chars, (t.chars || t.code) && this.sendMethod('verto.info', {
                        txt: e,
                        noDialogParams: !0
                    })
                }
            }, {
                key: 'transfer',
                value: function(e, t) {
                    e && this.sendMethod('verto.modify', {
                        action: 'transfer',
                        destination: e,
                        params: t
                    })
                }
            }, {
                key: 'replace',
                value: function(e, t) {
                    e && this.sendMethod('verto.modify', {
                        action: 'replace',
                        replaceCallID: e,
                        params: t
                    })
                }
            }, {
                key: 'hold',
                value: function(e) {
                    this.sendMethod('verto.modify', {
                        action: 'hold',
                        params: e
                    })
                }
            }, {
                key: 'unhold',
                value: function(e) {
                    this.sendMethod('verto.modify', {
                        action: 'unhold',
                        params: e
                    })
                }
            }, {
                key: 'toggleHold',
                value: function(e) {
                    this.sendMethod('verto.modify', {
                        action: 'toggleHold',
                        params: e
                    })
                }
            }, {
                key: 'message',
                value: function(e) {
                    var t = 0
                    return e.from = this.params.login, e.to || (console.error('Missing To'), t++), e.body || (console.error('Missing Body'), t++), !t && (this.sendMethod('verto.info', {
                        msg: e
                    }), !0)
                }
            }, {
                key: 'answer',
                value: function(e) {
                    var t = this
                    if (!t.answered) {
                        e || (e = {}), e.sdp = t.params.sdp
                        var n = function() {
                            e && (t.rtc.updateOptions(e), e.useVideo && t.useVideo(!0), t.params.callee_id_name = e.callee_id_name, t.params.callee_id_number = e.callee_id_number, e.useCamera && (t.useCamera = e.useCamera, t.useCameraLabel = e.useCameraLabel), e.useMic && (t.useMic = e.useMic, t.useMicLabel = e.useMicLabel), e.useSpeak && (t.useSpeak = e.useSpeak)), t.rtc.createAnswer(e), t.answered = !0
                        }
                        if (t.callbacks.beforeAnswer) {
                            var o = t.callbacks.beforeAnswer(t, e)
                            o && o instanceof Promise ? o.then(function() {
                                n()
                            }).catch(function(e) {
                                console.error('beforeAnswer promise rejected', e)
                            }) : n()
                        } else n()
                    }
                }
            }, {
                key: 'changeMediaTag',
                value: function(e) {
                    if (typeof this.audioStream !== 'function') {
                        var t = document.querySelector(e)
                        t ? (this.audioStream = t, this.videoStream && (this.videoStream = t), this.rtc.changeAudio(e), this.params.useVideo && this.rtc.changeVideo(e), console.log('changeMediaTag to ', e)) : console.error('Element not found', e)
                    } else console.error('changeMediaTag is not supported in this browser')
                }
            }, {
                key: 'changeMediaTagOnFly',
                value: function(e) {
                    if (typeof this.audioStream !== 'function') {
                        var t = document.querySelector(e)
                        if (!t) return void console.error('Element not found', e)
                        if (this.audioStream) {
                            var n = this.audioStream.srcObject
                            this.audioStream = t, this.audioStream.srcObject = n
                        } else this.audioStream = t, this.rtc.remoteStream && (this.audioStream.srcObject = this.rtc.remoteStream)
                        this.rtc.changeAudio(e), this.params.useVideo && this.rtc.changeVideo(e), console.log('changeMediaTag on fly to ', e)
                    } else console.error('changeMediaTagOnFly not supported when using set tag callback')
                }
            }, {
                key: 'changeLocalMediaTagOnFly',
                value: function(e) {
                    if (typeof this.audioStream !== 'function') {
                        var t = document.querySelector(e)
                        if (t) {
                            var n; var o = (n = this.localVideo) === null || void 0 === n ? void 0 : n.srcObject
                            this.localVideo = t, o ? this.localVideo.srcObject = o : this.rtc.options.localVideoStream && (this.localVideo.srcObject = this.rtc.options.localVideoStream), this.rtc.changeLocalVideo(e)
                        } else console.error('Element not found', e)
                    } else console.error('changeLocalMediaTagOnFly not supported when using set tag callback')
                }
            }, {
                key: 'changeLocalMediaTag',
                value: function(e) {
                    if (typeof this.localVideo !== 'function') {
                        var t = document.querySelector(e)
                        t ? (this.localVideo = t, this.rtc.changeLocalVideo(e)) : console.error('Element not found', e)
                    } else console.error('changeLocalMediaTag not supported when using set tag callback')
                }
            }, {
                key: 'onMediaTagUpdate',
                value: function() {
                    this.rtc.onMediaTagUpdate()
                }
            }, {
                key: 'sdpPreHandle',
                value: function(e) {
                    if (!this.rtc.offerSdpVideoFirst) return null
                    var t = (e.match(/m=audio/g) || []).length
                    var n = (e.match(/m=video/g) || []).length
                    if (t !== 1 && n !== 1) return console.warn('more than 1 video or audio tracks'), null
                    var o = e.indexOf('m=audio')
                    var r = e.indexOf('m=video')
                    if (r < o) return null
                    var a = e.substring(0, o)
                    var i = e.substring(o, r)
                    var s = e.substring(r)
                    var c = ''.concat(a).concat(s).concat(i)
                    return console.log('reverse sdp: \n', c), c
                }
            }, {
                key: 'answerSdpPreHandle',
                value: function(e) {
                    var t = this
                    console.log('answerSdpPreHandle========================\n')
                    var n = (e.match(/m=audio/g) || []).length
                    var o = (e.match(/m=video/g) || []).length
                    if (n !== 1 && o !== 1) return console.warn('more than 1 video or audio tracks'), e
                    var r = e.indexOf('m=audio')
                    var a = e.indexOf('m=video')
                    if (a <= -1) return e
                    t.rtc.offerSdpVideoFirst ? console.info('offer video first') : console.info('offer audio first')
                    var i = t.rtc.offerSdpInfo
                    if (i && !i.hasVideo && a !== -1) {
                        if (a < r) {
                            var s = e.substring(0, a)
                            var c = e.substring(r)
                            var l = ''.concat(s).concat(c)
                            return console.log('handled sdp: \n', l), l
                        }
                        var u = e.substring(0, r)
                        var d = e.substring(r, a)
                        var p = ''.concat(u).concat(d)
                        return console.log('handled1 sdp: \n', p), p
                    }
                    if (t.rtc.offerSdpVideoFirst) {
                        if (a > r) {
                            console.log('oldSdp>>>>>' + e)
                            var h = e.substring(0, r)
                            var f = e.substring(r, a)
                            var m = e.substring(a)
                            var v = ''.concat(h).concat(m).concat(f)
                            return console.log('offerSdpVideoFirst reverse sdp: \n', v), v
                        }
                    } else if (a < r) {
                        var g = e.substring(0, a)
                        var y = e.substring(a, r)
                        var b = e.substring(r)
                        var k = ''.concat(g).concat(b).concat(y)
                        return console.log('reverse sdp: \n', k), k
                    }
                    return t.rtc.offerSdpVideoFirst = !1, e
                }
            }, {
                key: 'handleAnswer',
                value: function(e) {
                    var t = this
                    if (t.gotAnswer = !0, !(t.state.val >= Dt.enum.state.active.val && t.state.val != Dt.enum.state.bridge.val)) {
                        if (t.state.val >= Dt.enum.state.early.val) t.setState(Dt.enum.state.active)
                        else if (t.gotEarly) console.log('Dialog ' + t.callID + ' Got answer while still establishing early media, delaying...')
                        else {
                            console.log('Dialog ' + t.callID + ' Answering Channel')
                            var n = this.sdpPreHandle(e.sdp)
                            n && (e.sdp = n), t.rtc.answer(e.sdp, function() {
                                t.setState(Dt.enum.state.active)
                            }, function(e) {
                                console.error(e), console.error('answer failed, hangup\n'), t.hangup()
                            }), console.log('Dialog ' + t.callID + 'ANSWER SDP', e.sdp)
                        }
                    }
                }
            }, {
                key: 'cidString',
                value: function(e) {
                    return this.params.remote_caller_id_name + (e ? ' &lt;' : ' <') + this.params.remote_caller_id_number + (e ? '&gt;' : '>')
                }
            }, {
                key: 'sendMessage',
                value: function(e, t) {
                    var n = this
                    n.callbacks.onMessage && n.callbacks.onMessage(n.verto, n, e, t)
                }
            }, {
                key: 'handleInfo',
                value: function(e) {
                    this.sendMessage(Dt.enum.message.info, e)
                }
            }, {
                key: 'handleDisplay',
                value: function(e) {
                    var t = this
                    e.display_name && (t.params.remote_caller_id_name = e.display_name), e.display_number && (t.params.remote_caller_id_number = e.display_number), t.sendMessage(Dt.enum.message.display, {})
                }
            }, {
                key: 'handleMedia',
                value: function(e) {
                    var t = this
                    if (!(t.state.val >= Dt.enum.state.early.val)) {
                        t.gotEarly = !0
                        var n = this.sdpPreHandle(e.sdp)
                        n && (e.sdp = n), t.rtc.answer(e.sdp, function() {
                            console.log('Dialog ' + t.callID + ' Establishing early media'), t.setState(Dt.enum.state.early), t.gotAnswer && (console.log('Dialog ' + t.callID + 'Answering Channel'), t.setState(Dt.enum.state.active))
                        }, function(e) {
                            console.error(e), console.error('answer failed, hangup\n'), t.hangup()
                        }), console.log('Dialog ' + t.callID + 'EARLY SDP', e.sdp)
                    }
                }
            }, {
                key: 'handleBridge',
                value: function(e) {
                    var t = this
                    console.log('Dialog ' + t.callID + ' set bridge state'), e && console.log('vertoBridgeGuest===' + e), e == 1 || e == 'true' ? (console.log('vertoBridgeGuest is true'), t.setState(Dt.enum.state.bridgeGuest)) : (console.log('vertoBridgeGuest is false'), t.setState(Dt.enum.state.bridge))
                }
            }, {
                key: 'checkStateChange',
                value: function(e, t) {
                    return e.name == t.name ? (console.log('old state is same with new state\n', e.name), !0) : !(t !== Dt.enum.state.purge && !Dt.enum.states[e.name][t.name])
                }
            }, {
                key: 'find_name',
                value: function(e) {
                    if (e == 'any') return this.verto.audioOutDevices[0]
                    for (var t in this.verto.audioOutDevices) {
                        var n = this.verto.audioOutDevices[t]
                        if (n.id === e) return n.label
                    }
                    return e
                }
            }, {
                key: 'find_audioOutDevice',
                value: function(e) {
                    if (Dt.audioOutDevices.length < 1) return null
                    if (e == 'any') return Dt.audioOutDevices[0]
                    for (var t in Dt.audioOutDevices) {
                        var n = Dt.audioOutDevices[t]
                        if (n.id === e) return n
                    }
                    return null
                }
            }, {
                key: 'updateAudioParams',
                value: function(e) {
                    this.rtc.updateAudioParams(e)
                }
            }, {
                key: 'updateFrameRate',
                value: function(e, t, n) {
                    this.rtc.updateVideoParams(e, t, n)
                }
            }, {
                key: 'updateResolution',
                value: function(e, t, n) {
                    this.rtc.updateVideoParams(e, t, n)
                }
            }, {
                key: 'updateMaxBitrate',
                value: function(e, t, n) {
                    this.rtc.updateEncodingParameters('maxBitrate', e, t, n)
                }
            }, {
                key: 'updateAudioInput',
                value: function(e, t, n) {
                    this.rtc.updateInputDeviceParam('useMic', e, t, n)
                }
            }, {
                key: 'updateAudioOutput',
                value: function(e, t, n) {
                    var o = this
                    if (o.rtc.screenStream) return console.error('Not allow udpate useSpeak for share screen'), void (n && n())
                    e != 'none' ? (o.rtc.peer.unMuteTrack(o.rtc.remoteStream, 'useSpeak'), o.setAudioPlaybackDevice(e, function(e) {
                        e ? t && t() : n && n()
                    })) : o.rtc.peer.muteTrack(o.rtc.remoteStream, 'useSpeak')
                }
            }, {
                key: 'updateVideoInput',
                value: function(e, t, n) {
                    this.rtc.updateInputDeviceParam('useCamera', e, t, n)
                }
            }]), e
        }())
        const mt = ft
        var vt = (function() {
            function e(t, n) {
                p(this, e), this.params = Object.assign({}, n), this.verto = t
            }
            return f(e, [{
                key: 'setGroup',
                value: function(e) {
                    this.params.group = e
                }
            }, {
                key: 'agentName',
                value: function(e) {
                    return this.params.group ? this.params.group + '.' + e : e
                }
            }, {
                key: 'eventChannel',
                value: function(e) {
                    var t = 'vcc'
                    return this.params.group && (t = t + '.' + this.params.group), e ? t + '.' + e : t
                }
            }, {
                key: 'ccLogin',
                value: function(e, t, n, o, r) {
                    this.execute('ccLogin', {
                        queue: e,
                        agent: this.agentName(t),
                        extn: n
                    }, o, r)
                }
            }, {
                key: 'ccLogout',
                value: function(e, t, n, o) {
                    this.execute('ccLogout', {
                        queue: e,
                        agent: this.agentName(t)
                    }, n, o)
                }
            }, {
                key: 'ccGoReady',
                value: function(e, t, n, o) {
                    this.execute('ccGoReady', {
                        queue: e,
                        agent: this.agentName(t)
                    }, n, o)
                }
            }, {
                key: 'ccGoBreak',
                value: function(e, t, n, o, r) {
                    this.execute('ccGoBreak', {
                        queue: e,
                        agent: this.agentName(t),
                        reason: n
                    }, o, r)
                }
            }, {
                key: 'ccAnswer',
                value: function(e, t, n) {
                    this.execute('ccAnswer', {
                        destUUID: e
                    }, t, n)
                }
            }, {
                key: 'ccKill',
                value: function(e, t, n) {
                    this.execute('ccKill', {
                        destUUID: e
                    }, t, n)
                }
            }, {
                key: 'ccHold',
                value: function(e, t, n) {
                    this.execute('ccHold', {
                        callID: e
                    }, t, n)
                }
            }, {
                key: 'ccUnHold',
                value: function(e, t, n) {
                    this.execute('ccUnHold', {
                        callID: e
                    }, t, n)
                }
            }, {
                key: 'ccTransfer',
                value: function(e, t, n, o, r, a, i) {
                    this.execute('ccTransfer', {
                        destNumber: n,
                        callerNumber: t,
                        callID: e,
                        earlyMedia: o,
                        type: r
                    }, a, i)
                }
            }, {
                key: 'ccDial',
                value: function(e, t, n, o, r, a, i, s, c, l, u) {
                    this.execute('ccDial', {
                        agent: this.agentName(e),
                        extn: t,
                        destNumber: o,
                        callerNumber: n,
                        earlyMedia: r,
                        auto_answer: a,
                        autoRecord: i,
                        mediaRecordPath: s,
                        answerRecordPath: c
                    }, l, u)
                }
            }, {
                key: 'ccThreeWay',
                value: function(e, t, n, o, r, a) {
                    this.execute('ccThreeWay', {
                        agent: this.agentName(e),
                        callID: o,
                        destAgent: this.agentName(n),
                        destExtn: t
                    }, r, a)
                }
            }, {
                key: 'ccMonitor',
                value: function(e, t, n, o, r, a) {
                    this.execute('ccMonitor', {
                        agent: this.agentName(e),
                        extn: t,
                        destUUID: o,
                        destAgent: n
                    }, r, a)
                }
            }, {
                key: 'ccIntercept',
                value: function(e, t, n, o, r, a) {
                    this.execute('ccIntercept', {
                        agent: this.agentName(e),
                        extn: t,
                        destUUID: o,
                        destAgent: n
                    }, r, a)
                }
            }, {
                key: 'ccConsult',
                value: function(e, t, n, o, r, a) {
                    this.execute('ccConsult', {
                        agent: this.agentName(e),
                        destExtn: t,
                        callID: o,
                        destAgent: n
                    }, r, a)
                }
            }, {
                key: 'ccTransferConsult',
                value: function(e, t, n) {
                    this.execute('ccTransferConsult', {
                        callID: e
                    }, t, n)
                }
            }, {
                key: 'ccCancelConsult',
                value: function(e, t, n) {
                    this.execute('ccCancelConsult', {
                        callID: e
                    }, t, n)
                }
            }, {
                key: 'execute',
                value: function(e, t, n, o) {
                    this.verto.sendMethod('jsapi', {
                        command: 'lua',
                        data: {
                            method: 'ccc',
                            func: e,
                            data: t
                        }
                    }, n, o)
                }
            }]), e
        }())
        const gt = vt

        function yt(e, t) {
            (t == null || t > e.length) && (t = e.length)
            for (var n = 0, o = new Array(t); n < t; n++) o[n] = e[n]
            return o
        }
        var bt = (function() {
            function e(t) {
                p(this, e), this.verto = t, this.pluginsMap = new Map()
            }
            return f(e, [{
                key: 'register',
                value: function(e) {
                    var t
                    if (e) return this.pluginsMap.set(e.name, e), (t = e.onRegister) === null || void 0 === t || t.call(e), e
                }
            }, {
                key: 'unregister',
                value: function(e) {
                    var t
                    this.pluginsMap.has(e.name) && ((t = e.onUnregister) === null || void 0 === t || t.call(e), this.pluginsMap.delete(e.name))
                }
            }, {
                key: 'getPlugin',
                value: function(e) {
                    return this.pluginsMap.get(e)
                }
            }, {
                key: 'onHandleMessage',
                value: function(e, t) {
                    var n; var o = (function(e, t) {
                        var n = typeof Symbol !== 'undefined' && e[Symbol.iterator] || e['@@iterator']
                        if (!n) {
                            if (Array.isArray(e) || (n = (function(e, t) {
                                if (e) {
                                    if (typeof e === 'string') return yt(e, t)
                                    var n = Object.prototype.toString.call(e).slice(8, -1)
                                    return n === 'Object' && e.constructor && (n = e.constructor.name), n === 'Map' || n === 'Set' ? Array.from(e) : n === 'Arguments' || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n) ? yt(e, t) : void 0
                                }
                            }(e))) || t && e && typeof e.length === 'number') {
                                n && (e = n)
                                var o = 0
                                var r = function() {}
                                return {
                                    s: r,
                                    n: function() {
                                        return o >= e.length ? {
                                            done: !0
                                        } : {
                                            done: !1,
                                            value: e[o++]
                                        }
                                    },
                                    e: function(e) {
                                        throw e
                                    },
                                    f: r
                                }
                            }
                            throw new TypeError('Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.')
                        }
                        var a; var i = !0
                        var s = !1
                        return {
                            s: function() {
                                n = n.call(e)
                            },
                            n: function() {
                                var e = n.next()
                                return i = e.done, e
                            },
                            e: function(e) {
                                s = !0, a = e
                            },
                            f: function() {
                                try {
                                    i || n.return == null || n.return()
                                } finally {
                                    if (s) throw a
                                }
                            }
                        }
                    }(this.pluginsMap.values()))
                    try {
                        for (o.s(); !(n = o.n()).done;) {
                            var r; var a = n.value(r = a.onHandleMessage) === null || void 0 === r || r.call(a, e, t)
                        }
                    } catch (e) {
                        o.e(e)
                    } finally {
                        o.f()
                    }
                }
            }]), e
        }())
        const kt = bt

        function St() {
            var e = new Uint16Array(8)
            window.crypto.getRandomValues(e)
            var t = function(e) {
                for (var t = e.toString(16); t.length < 4;) t = '0' + t
                return t
            }
            return t(e[0]) + t(e[1]) + '-' + t(e[2]) + '-' + t(e[3]) + '-' + t(e[4]) + '-' + t(e[5]) + t(e[6]) + t(e[7])
        }

        function Ct() {
            return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(e) {
                var t = 16 * Math.random() | 0
                return (e === 'x' ? t : 3 & t | 8).toString(16)
            })
        }

        function wt(e) {
            var t = 0
            var n = {}
            return e.split(' ').map(function(e) {
                return n[e] = {
                    name: e,
                    val: t++
                }, n
            }), Object.freeze(n)
        }
        var Pt = 0

        function Tt(e, t) {
            var n = Object.keys(e)
            if (Object.getOwnPropertySymbols) {
                var o = Object.getOwnPropertySymbols(e)
                t && (o = o.filter(function(t) {
                    return Object.getOwnPropertyDescriptor(e, t).enumerable
                })), n.push.apply(n, o)
            }
            return n
        }

        function _t(e) {
            for (var t = 1; t < arguments.length; t++) {
                var n = arguments[t] != null ? arguments[t] : {}
                t % 2 ? Tt(Object(n), !0).forEach(function(t) {
                    u(e, t, n[t])
                }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : Tt(Object(n)).forEach(function(t) {
                    Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t))
                })
            }
            return e
        }
        var Dt = (function() {
            function e(t, n) {
                p(this, e), this._ws_socket = null, this.q = [], this._ws_callbacks = {}, this._current_id = 0, this.options = {}, this.SERNO = 1, this.dialog = null, this.dialogs = {}, this.params = t, this.callbacks = n, this.videoDevices = [], this.audioInDevices = [], this.audioOutDevices = [], this.rpcClient = this, this.eventSUBS = {}, this.plugin = new kt(this), this.generateGUID = void 0 !== window.crypto && void 0 !== window.crypto.getRandomValues ? St : Ct, this._heartbeat = null, this._failCount = 0, this.connect()
            }
            var t, n
            return f(e, [{
                key: 'connect',
                value: function(e, t) {
                    var n = this
                    if (e || (e = this.params), t ? console.log('callbacks is not null\n') : (t = this.callbacks, console.log('callbacks is null\n')), e && e.socketUrl) {
                        this.options = Object.assign({
                            login: null,
                            passwd: null,
                            socketUrl: null,
                            autoReconnect: !0,
                            loglevel: 'debug',
                            keepAlive: !1,
                            heartBeatCallBack: function() {
                                return n.ping()
                            },
                            tag: null,
                            ringer_tag: null,
                            localTag: null,
                            videoParams: {},
                            audioParams: {},
                            loginParams: {},
                            deviceParams: {
                                onResCheck: null
                            },
                            userVariables: {},
                            iceServers: !1,
                            ringSleep: 6e3,
                            sessid: null,
                            useStream: null,
                            onmessage: function(e) {
                                return n.handleMessage(e.eventData)
                            },
                            onWSConnect: function(e) {
                                console.log('verto ws connected'), e.login()
                            },
                            onWSLogin: function() {},
                            onWSClose: function() {
                                n.purge()
                            }
                        }, e, t), console.log('options tag', this.options.tag), console.log('verto ws connect to :', this.options.socketUrl), window.verto_log_level && window.verto_log_level > 0 && (console.info('options', this.options), console.info('verto_params', e)), this.options.deviceParams.useCamera && dt.getValidRes(this.options.deviceParams.useCamera, this.options.deviceParams.onResCheck), this.options.deviceParams.useMic || (this.options.deviceParams.useMic = 'any'), this.options.deviceParams.useSpeak || (this.options.deviceParams.useSpeak = 'any'), this.options.sessid ? this.sessid = this.options.sessid : (this.sessid = sessionStorage.getItem('verto_session_uuid') || this.generateGUID(), sessionStorage.setItem('verto_session_uuid', this.sessid)), this.dialogs = {}, this.callbacks = t || {}, this.eventSUBS = {}, this.connectSocket()
                        var o = this.options.ringer_tag || this.options.tag
                        typeof o === 'function' && (o = o()), this.options.ringFile && o && (this.ringer = document.getElementById(o))
                    }
                }
            }, {
                key: 'connectSocket',
                value: function() {
                    var e = this
                    return e.to && clearTimeout(e.to), e.socketReady() || (e.authing = !1, e._ws_socket && (delete e._ws_socket, e._ws_socket = null), e._ws_socket = new WebSocket(e.options.socketUrl), e._ws_socket && (e._ws_socket.onmessage = function(t) {
                        e._onMessage(t)
                    }, e._ws_socket.onclose = function() {
                        e.ws_sleep || (e.ws_sleep = 1e3), e.options.onWSClose && e.options.onWSClose(e), e._heartbeat && (clearInterval(e._heartbeat), e._heartbeat = null), e.options.autoReconnect && (console.error('Websocket Lost ' + e.ws_cnt + ' sleep: ' + e.ws_sleep + 'msec'), e.to = setTimeout(function() {
                            console.log('Attempting Reconnection....'), e.connectSocket()
                        }, e.ws_sleep), e.ws_cnt++, e.ws_sleep < 3e3 && e.ws_cnt % 10 == 0 && (e.ws_sleep += 1e3))
                    }, e._ws_socket.onopen = function() {
                        if (e.to && clearTimeout(e.to), e._heartbeat && (clearTimeout(e._heartbeat), e._heartbeat = null), e.options.keepAlive) {
                            var t = 1e4
                            c(e.options.keepAlive) == 'object' && typeof e.options.keepAlive.interval === 'number' && (t = e.options.keepAlive.interval), e._heartbeat = setInterval(function() {
                                e._keepAlive()
                            }, t)
                        }
                        var n
                        for (e.ws_sleep = 1e3, e.ws_cnt = 0, e.options.onWSConnect && e.options.onWSConnect(e); n = e.q.pop();) e.websocketSend.call(e, n)
                    })), !!e._ws_socket
                }
            }, {
                key: '_keepAlive',
                value: function() {
                    var e = this
                    this.options.heartBeatCallBack(e).then(function() {
                        e._failCount = 0
                    }).catch(function() {
                        e._failCount++
                        var t = 2
                        c(e.options.keepAlive) == 'object' && typeof e.options.keepAlive.maxFailed === 'number' && (t = e.options.keepAlive.maxFailed), e._failCount === t && (console.error('keep live failed time >', e._failCount, ' Websocket Lost'), e._failCount = 0, e.closeSocket(1001))
                    })
                }
            }, {
                key: 'ping',
                value: function() {
                    var e = this
                    if (this.socketReady()) {
                        return new Promise(function(t, n) {
                            e.call('Uas.Ping', null, function() {
                                t()
                            }, function() {
                                n()
                            })
                        })
                    }
                }
            }, {
                key: 'socketReady',
                value: function() {
                    return !(this._ws_socket === null || this._ws_socket.readyState > 1)
                }
            }, {
                key: 'purge',
                value: function() {
                    var t = this
                    console.log('purging dialogs'), Object.keys(t.dialogs).forEach(function(n) {
                        t.dialogs[n].setState(e.enum.state.purge)
                    }), t.eventSUBS = {}
                }
            }, {
                key: 'call',
                value: function(e, t, n, o) {
                    t || (t = {}), this.sessid && (t.sessid = this.sessid)
                    var r = {
                        jsonrpc: '2.0',
                        method: e,
                        params: t,
                        id: this._current_id++
                    }
                    e.startsWith('XNode.') && (t.uuid ? r.uuid = t.uuid : console.log('Missing uuid in param')), this.logif(3) && console.log('Request: ', r), n || (n = function(t) {
                        console.log(e + ' Success: ', t)
                    }), o || (o = function(e) {
                        console.log('Error: ', e)
                    })
                    var a = JSON.stringify(r)
                    !this._ws_socket || this._ws_socket.readyState < 1 ? this.q.push(a) : this.websocketSend(a), 'id' in r && void 0 !== n && (this._ws_callbacks[r.id] = {
                        request: a,
                        request_obj: r,
                        success_cb: n,
                        error_cb: o
                    })
                }
            }, {
                key: 'websocketSend',
                value: function(e) {
                    this._ws_socket ? (this.logif(6) && console.log('ws send: ', e), this._ws_socket.send(e)) : console.error('websocketSend: no websocket')
                }
            }, {
                key: 'notify',
                value: function(e, t) {
                    t || (t = {}), this.sessid && (t.sessid = this.sessid)
                    var n = {
                        jsonrpc: '2.0',
                        method: e,
                        params: t
                    }
                    var o = JSON.stringify(n)
                    !this._ws_socket || this._ws_socket.readyState < 1 ? this.q.push(o) : this.websocketSend(o)
                }
            }, {
                key: '_onMessage',
                value: function(e) {
                    var t; var n = this
                    if (e.data[0] !== '#' || e.data[1] !== 'S' || e.data[2] !== 'P') {
                        if (e.data) {
                            if (c(t = JSON.parse(e.data)) === 'object' && 'jsonrpc' in t && t.jsonrpc === '2.0') {
                                if ('result' in t && this._ws_callbacks[t.id]) {
                                    var o = this._ws_callbacks[t.id].success_cb
                                    return delete this._ws_callbacks[t.id], void o(t.result, this)
                                }
                                if ('error' in t && n._ws_callbacks[t.id]) {
                                    var r = n._ws_callbacks[t.id].error_cb
                                    var a = n._ws_callbacks[t.id].request
                                    return !n.authing && t.error.code === -32e3 && n.options.login && (n.options.passwd || n.options.loginParams && (n.options.loginParams.xui_sessid || n.options.loginParams.xcc_token)) ? (this.last_response = t, n.authing = !0, void n.call('login', {
                                        login: n.options.login,
                                        passwd: n.options.passwd,
                                        loginParams: n.options.loginParams,
                                        userVariables: n.options.userVariables
                                    }, this._ws_callbacks[t.id].request_obj.method === 'login' ? function() {
                                        n.authing = !1, console.log('logged in'), delete n._ws_callbacks[t.id], n.options.autoReconnect = !0, n.options.onWSLogin && n.options.onWSLogin(n, !0)
                                    } : function() {
                                        n.authing = !1, console.log('logged in, resending request id: ' + t.id)
                                        var e = n.options.getSocket(n.wsOnMessage)
                                        e !== null && e.send(a), n.options.onWSLogin && n.options.onWSLogin(n, !0)
                                    }, function() {
                                        console.log('error logging in, request id:', t.id), delete n._ws_callbacks[t.id], r(t.error, this), n.options.onWSLogin && (n.last_response = t, n.options.onWSLogin(n, !1))
                                    })) : (n.authing && t.error.code === -32001 && (n.last_response = t, n.options.onWSLogin && n.options.onWSLogin(n, !1)), delete n._ws_callbacks[t.id], void r(t.error, n))
                                }
                            }
                            if (typeof this.options.onmessage === 'function') {
                                e.eventData = t, e.eventData || (e.eventData = {})
                                var i = this.options.onmessage(e)
                                if (i && c(i) === 'object' && e.eventData.id) {
                                    var s = {
                                        jsonrpc: '2.0',
                                        id: e.eventData.id,
                                        result: i
                                    }
                                    this.websocketSend(JSON.stringify(s))
                                }
                            }
                        } else console.log('todo: fixme: got empty event.data', e)
                    } else if (e.data[3] === 'U') this.up_dur = parseInt(e.data.substring(4))
                    else if (this.speedCB && e.data[3] === 'D') {
                        this.down_dur = parseInt(e.data.substring(4))
                        var l = (8 * this.speedBytes / (this.up_dur / 1e3) / 1024).toFixed(0)
                        var u = (8 * this.speedBytes / (this.down_dur / 1e3) / 1024).toFixed(0)
                        console.info('Speed Test: Up: ' + l + ' Down: ' + u)
                        var d = this.speedCB
                        this.speedCB = null, d(e, {
                            upDur: this.up_dur,
                            downDur: this.down_dur,
                            upKPS: l,
                            downKPS: u
                        })
                    }
                }
            }, {
                key: 'removeVideoSDP',
                value: function(e) {
                    var t = e
                    var n = e.indexOf('m=audio')
                    var o = e.indexOf('m=video')
                    if (o) {
                        if (n > o) {
                            var r = e.substring(0, o)
                            var a = e.substring(n)
                            return ''.concat(r).concat(a), d('newSdp'), console.log('new sdp: \n', t), t
                        }
                        var i = e.substring(0, n)
                        var s = e.substring(n, o)
                        return ''.concat(i).concat(s), d('newSdp'), console.log('new sdp: \n', t), t
                    }
                    return t
                }
            }, {
                key: 'handleMessage',
                value: function(t) {
                    var n = this
                    if (t && t.method) {
                        if (this.plugin.onHandleMessage(n, t), t.params.callID) {
                            var o = n.dialogs[t.params.callID]
                            if (t.method === 'verto.attach' && o && (delete o.verto.dialogs[o.callID], o.rtc.stop(), o = null), o) {
                                switch (t.params.node_uuid && (o.node_uuid = t.params.node_uuid), t.method) {
                                    case 'verto.bye':
                                        o.hangup(t.params)
                                        break
                                    case 'verto.answer':
                                        o.handleAnswer(t.params)
                                        break
                                    case 'verto.media':
                                        o.handleMedia(t.params)
                                        break
                                    case 'verto.display':
                                        o.handleDisplay(t.params)
                                        break
                                    case 'verto.info':
                                        o.handleInfo(t.params)
                                        break
                                    case 'verto.trying':
                                        console.log('not implied')
                                        break
                                    case 'verto.bridge':
                                        console.log('verto bridge'), o.handleBridge(t.params.vertoBridgeGuest)
                                        break
                                    case 'verto.modify':
                                        if (!t.params.sdp) break
                                        if (t.params.action != 'updateMedia') break
                                        var r = t.params.sdp
                                        var a = o.answerSdpPreHandle(t.params.sdp)
                                        r != a ? (console.log('RECV verto answer SDP>>>', t.params.sdp), console.log('Reverse verto answer SDP>>>', a)) : console.log('RECV verto answer SDP', t.params.sdp)
                                        var i = !1
                                        o.rtc.answer(a, function() {
                                            console.error('Dialog================== ' + o.callID + 'Establishing reinvite media'), o.params.update_media = !1, o.rtc.attach = !1, o.params.updateMediaCallback ? (i = !0, a.indexOf('m=video') > -1 ? (console.log('upgrade to video'), a.indexOf('m=video 0') > -1 ? (o.videoStream = null, o.params.updateMediaCallback('video', 'failed')) : o.params.updateMediaCallback('video', 'success')) : (console.log('downgrade to audio'), o.params.updateMediaCallback('audio', 'success'))) : console.error('dialog params updateMediaCallback is null\n'), !i && o.verto.options.updateMediaCallback && (a.indexOf('m=video') > -1 ? (console.log('upgrade to video'), a.indexOf('m=video 0') > -1 ? (o.videoStream = null, o.verto.options.updateMediaCallback('video', 'failed')) : o.verto.options.updateMediaCallback('video', 'success')) : (console.log('downgrade to audio'), o.verto.options.updateMediaCallback('audio', 'success')))
                                        }, function(e) {
                                            console.info(e), o.hangup()
                                        })
                                        break
                                    default:
                                        console.debug('INVALID METHOD OR NON-EXISTANT CALL REFERENCE IGNORED', o, t.method)
                                }
                            } else {
                                switch (t.method) {
                                    case 'verto.attach':
                                        t.params.attach = !0, t.params.sdp && t.params.sdp.indexOf('m=video') > 0 ? (t.params.useVideo = !0, t.params.wantVideo = !0, t.params.media_update === 'true' && typeof this.callbacks.updateMediaConfirm === 'function' && (this.callbacks.updateMediaConfirm() || (t.params.useVideo = !1, t.params.useCamera = null, t.params.sdp = this.removeVideoSDP(t.params.sdp)))) : t.params.useVideo = !1, t.params.sdp && t.params.sdp.indexOf('stereo=1') > 0 && (t.params.useStereo = !0), (o = new mt(e.enum.direction.inbound, n, t.params)).setState(e.enum.state.recovering), t.params.node_uuid && (o.node_uuid = t.params.node_uuid)
                                        break
                                    case 'verto.invite':
                                        t.params.sdp && t.params.sdp.indexOf('m=video') > 0 && (t.params.wantVideo = !0), t.params.sdp && t.params.sdp.indexOf('stereo=1') > 0 && (t.params.useStereo = !0), o = new mt(e.enum.direction.inbound, n, t.params), t.params.node_uuid && (o.node_uuid = t.params.node_uuid)
                                        break
                                    default:
                                        console.debug('INVALID METHOD OR NON-EXISTANT CALL REFERENCE IGNORED')
                                }
                            }
                            return {
                                method: t.method
                            }
                        }
                        switch (t.method) {
                            case 'verto.punt':
                                n.purge(), n.logout()
                                break
                            case 'verto.event':
                                var s = null
                                var c = null
                                if (t.params && (c = t.params.eventChannel), c && !(s = n.eventSUBS[c])) {
                                    for (var l = c.split('.'), u = l.length - 1; u > 0; u--) {
                                        for (var d = l[0], p = 1; p < u; p++) d = d + '.' + l[p]
                                        if (s = n.eventSUBS[d]) break
                                    }
                                }!s && c && c === n.sessid ? n.callbacks.onMessage && n.callbacks.onMessage(n, null, e.enum.message.pvtEvent, t.params) : !s && c && n.dialogs[c] ? n.dialogs[c].sendMessage(e.enum.message.pvtEvent, t.params) : s ? s.forEach(function(e) {
                                    e && e.ready ? e.handler ? e.handler(n, t.params, e.userData) : n.callbacks.onEvent ? n.callbacks.onEvent(n, t.params, e.userData) : console.log('EVENT:', t.params) : console.error('invalid EVENT for ' + c + ' IGNORED')
                                }) : (c || (c = 'UNDEFINED'), console.error('UNSUBBED or invalid EVENT ' + c + ' IGNORED'))
                                break
                            case 'verto.info':
                                n.callbacks.onMessage && n.callbacks.onMessage(n, null, e.enum.message.info, t.params.msg)
                                break
                            case 'verto.clientReady':
                                n.callbacks.onMessage && (n.callbacks.onMessage(n, null, e.enum.message.clientReady, t.params), console.debug('CLIENT READY', t.params))
                                break
                            case 'verto.ping':
                                return {
                                    method: t.method
                                }
                            case 'im.chat':
                                n.callbacks.onChat && n.callbacks.onChat(n, t.params)
                                break
                            default:
                                console.error('INVALID METHOD OR NON-EXISTANT CALL REFERENCE IGNORED', t.method)
                        }
                    } else console.error('Invalid Data', t)
                }
            }, {
                key: 'processReply',
                value: function(e, t, n) {
                    var o = this
                    window.verto_log_level && window.verto_log_level > 0 && console.log('Response: ' + e, t, n), e === 'verto.subscribe' && (Object.keys(n.unauthorizedChannels || {}).forEach(function(e) {
                        !(function(e, t) {
                            console.error('drop unauthorized channel: ' + t), delete e.eventSUBS[t]
                        }(o, n.unauthorizedChannels[e]))
                    }), Object.keys(n.subscribedChannels || {}).forEach(function(e) {
                        !(function(e, t) {
                            for (var n in e.eventSUBS[t]) e.eventSUBS[t][n].ready = !0, console.log('subscribed to channel: ' + t), e.eventSUBS[t][n].readyHandler && e.eventSUBS[t][n].readyHandler(e, t)
                        }(o, n.subscribedChannels[e]))
                    }))
                }
            }, {
                key: 'sendMethod',
                value: function(e, t, n, o) {
                    var r = this
                    this.call(e, t, function(t) {
                        r.processReply(e, !0, t), console.log('sendMethod success', t), n && n(t)
                    }, function(t) {
                        console.log('sendMethod ERR', t), o && o(t), r.processReply(e, !1, t)
                    })
                }
            }, {
                key: 'broadcast',
                value: function(e, t) {
                    var n = {
                        eventChannel: e,
                        data: _t({}, t)
                    }
                    this.sendMethod('verto.broadcast', n)
                }
            }, {
                key: 'cmanBootstrap',
                value: function(e, t) {
                    var n = {
                        eventChannel: 'cman.bootstrap',
                        data: {
                            conferenceName: e,
                            domain: t
                        }
                    }
                    this.sendMethod('verto.broadcast', n)
                }
            }, {
                key: 'fsAPI',
                value: function(e, t, n, o) {
                    this.sendMethod('jsapi', {
                        command: 'fsapi',
                        data: {
                            cmd: e,
                            arg: t
                        }
                    }, n, o)
                }
            }, {
                key: 'fsStatusAPI',
                value: function(e, t) {
                    this.sendMethod('jsapi', {
                        command: 'fsapi',
                        data: {
                            cmd: 'status'
                        }
                    }, e, t)
                }
            }, {
                key: 'fsStatus',
                value: function(e, t) {
                    this.sendMethod('jsapi', {
                        command: 'status',
                        data: {}
                    }, e, t)
                }
            }, {
                key: 'fsSofia',
                value: function(e, t, n) {
                    this.sendMethod('jsapi', {
                        command: 'sofia.status.info',
                        data: {
                            profile: e
                        }
                    }, t, n)
                }
            }, {
                key: 'showFSAPI',
                value: function(e, t, n) {
                    this.sendMethod('jsapi', {
                        command: 'fsapi',
                        data: {
                            cmd: 'show',
                            arg: e + ' as json'
                        }
                    }, t, n)
                }
            }, {
                key: 'do_subscribe',
                value: function(e, t, n, o) {
                    var r = o || {}
                    var a = r.local
                    var i = {
                        eventChannel: t,
                        userData: r.userData,
                        handler: r.handler,
                        ready: !1,
                        readyHandler: r.readyHandler,
                        serno: e.SERNO++
                    }
                    var s = !1
                    return e.eventSUBS[t] || (e.eventSUBS[t] = [], n.push(t), s = !0), e.eventSUBS[t].push(i), a && (i.ready = !0, i.local = !0), !s && e.eventSUBS[t][0].ready && (i.ready = !0, i.readyHandler && i.readyHandler(e, t)), {
                        serno: i.serno,
                        eventChannel: t
                    }
                }
            }, {
                key: 'subscribe',
                value: function(e, t) {
                    var n = this
                    var o = []
                    var r = []
                    var a = t || {}
                    return typeof e === 'string' ? o.push(n.do_subscribe(n, e, r, a)) : Object.keys(e || {}).forEach(function() {
                        o.push(n.do_subscribe(n, e, r, a))
                    }), r.length && n.sendMethod('verto.subscribe', {
                        eventChannel: r.length === 1 ? r[0] : r,
                        subParams: a.subParams
                    }), o
                }
            }, {
                key: 'unsubscribe',
                value: function(e) {
                    var t = this
                    if (e) {
                        var n; var o = {}
                        typeof e === 'string' ? (delete t.eventSUBS[e], o[e]++) : Object.keys(e).forEach(function(n) {
                            var r = e[n].eventChannel
                            t.eventSUBS[r] && (t.eventSUBS[r] = t.eventSUBS[r].reduce(function(t, o) {
                                return o.serno !== e[n].serno && t.push(o), t
                            }, []), t.eventSUBS[r].length === 0 && (delete t.eventSUBS[r], o[r]++))
                        }), n = Object.keys(o).map(function(e) {
                            return console.log('Sending Unsubscribe for: ', e), e
                        }), n.length && t.sendMethod('verto.unsubscribe', {
                            eventChannel: n.length === 1 ? n[0] : n
                        })
                    } else {
                        Object.keys(t.eventSUBS).forEach(function(e) {
                            t.unsubscribe(t.eventSUBS[e])
                        })
                    }
                }
            }, {
                key: 'uas_subscribe',
                value: function(e) {
                    Rt.sendMethod('Uas.Subscribe', {
                        topics: e,
                        sessionid: this.sessid
                    })
                }
            }, {
                key: 'uas_unsubscribe',
                value: function(e) {
                    Rt.sendMethod('Uas.Unsubscribe', {
                        topics: e,
                        sessionid: this.sessid
                    })
                }
            }, {
                key: 'newCall',
                value: function(t, n, o, r) {
                    if (!this.socketReady()) return console.error('Not Connected...'), void (r && r())
                    t.useCamera && (this.options.deviceParams.useCamera = t.useCamera, this.options.deviceParams.useCameraLabel = t.useCameraLabel)
                    var a = new mt(e.enum.direction.outbound, this, t)
                    if (n && (a.callbacks = n), a.callbacks.beforeCall) {
                        var i = a.callbacks.beforeCall(a)
                        return i && i instanceof Promise ? i.then(function() {
                            a.invite(o, r)
                        }) : a.invite(o, r), a
                    }
                    return a.invite(o, r), a
                }
            }, {
                key: 'videoParams',
                value: function(e) {
                    console.log('videoParams', e), this.options.videoParams = Object.assign(e)
                }
            }, {
                key: 'logout',
                value: function(e, t, n) {
                    console.log('verto logout', e)
                    var o = this
                    var r = function(e) {
                        o.options.autoReconnect = !1, o.closeSocket(1e3), o.callbacks && o.callbacks.onWSClose && o.callbacks.onWSClose(o, e), o.purge()
                    }
                    this.call('logout', e || {}, function() {
                        t && t.call(), r(!0)
                    }, function(e) {
                        n && n(e), r(!1)
                    })
                }
            }, {
                key: 'logif',
                value: function(e) {
                    return !!(window.verto_log_level && window.verto_log_level >= e)
                }
            }, {
                key: 'closeSocket',
                value: function(e) {
                    var t = this
                    this.logif(1) && console.log('close socket! event: ', e), t._heartbeat && (clearInterval(t._heartbeat), t._heartbeat = null), t.socketReady() ? (this.logif(4) && console.trace('begin closeing Socket'), t._ws_socket.onclose = function() {
                        console.log('Socket Closed')
                    }, t._ws_socket.close(e)) : this.logif(1) && console.log('closing socket bug socket not ready')
                }
            }, {
                key: 'speedTest',
                value: function(e, t) {
                    var n = this._ws_socket
                    if (n) {
                        this.speedCB = t, this.speedBytes = e, n.send('#SPU ' + e)
                        var o; var r = e / 1024
                        var a = e % 1024
                        var i = new Array(1024).join('.')
                        for (o = 0; o < r; o++) n.send('#SPB ' + i)
                        a && n.send('#SPB ' + i), n.send('#SPE')
                    }
                }
            }, {
                key: 'deviceParams',
                value: function() {
                    var e = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : {}
                    this.options.deviceParams = _t(_t({}, this.options.deviceParams), e), e.useCamera && dt.getValidRes(this.options.deviceParams.useCamera, e ? e.onResCheck : void 0)
                }
            }, {
                key: 'iceServers',
                value: function(e) {
                    this.options.iceServers = e
                }
            }, {
                key: 'loginData',
                value: function(e) {
                    this.options.login = e.login, this.options.passwd = e.passwd, this.options.login = e.login, this.options.passwd = e.passwd, this.options.loginParams = e.loginParams, this.options.userVariables = e.userVariables
                }
            }, {
                key: 'login',
                value: function() {
                    var e = this
                    this.call('login', this.options, function() {
                        e.options.onWSLogin && e.options.onWSLogin.call(e, e, !0)
                    }, function() {
                        e.options.onWSLogin && e.options.onWSLogin.call(e, e, !1)
                    })
                }
            }, {
                key: 'hangup',
                value: function(e) {
                    var t = this
                    if (e) {
                        var n = this.dialogs[e]
                        n && n.hangup()
                    } else {
                        Object.keys(this.dialogs).forEach(function(e) {
                            t.dialogs[e].hangup()
                        })
                    }
                }
            }, {
                key: 'message',
                value: function(e) {
                    var t = 0
                    return e.from || (e.from = this.options.login), e.to || (console.error('Missing To'), t++), e.body || (console.error('Missing Body'), t++), !t && (this.sendMethod('verto.info', {
                        msg: e
                    }), !0)
                }
            }], [{
                key: 'init',
                value: function(e, t) {
                    var n = this
                    e || (e = {}), e.skipPermCheck || e.skipDeviceCheck ? e.skipPermCheck && !e.skipDeviceCheck ? n.checkDevices(t) : !e.skipPermCheck && e.skipDeviceCheck ? dt.checkPerms(function(e) {
                        t(e)
                    }, !0, !0) : t(null) : dt.checkPerms(function() {
                        n.checkDevices(t)
                    }, !0, !0)
                }
            }, {
                key: 'checkDevices',
                value: function(e) {
                    var t = this
                    console.info('enumerating devices')
                    var n; var o = []
                    var r = []
                    var a = []
                    var i = 0
                    var s = 0

                    function c(i) {
                        for (var s = 0; s !== i.length; ++s) {
                            var c = i[s]
                            var l = ''
                            console.log('设备-----', c.label)
                            console.log(c), console.log(c.kind + ': ' + c.label + ' id = ' + c.deviceId), c.kind === 'audioinput' ? (l = c.label || 'microphone ' + (o.length + 1), o.push({
                                id: c.deviceId,
                                kind: 'audio_in',
                                label: l
                            })) : c.kind === 'audiooutput' ? (l = c.label || 'speaker ' + (r.length + 1), r.push({
                                id: c.deviceId,
                                kind: 'audio_out',
                                label: l
                            })) : c.kind === 'videoinput' ? (l = c.label || 'camera ' + (a.length + 1), a.push({
                                id: c.deviceId,
                                kind: 'video',
                                label: l
                            })) : console.log('Some other kind of source/device: ', c)
                        }
                        t.videoDevices = a, t.audioInDevices = o, t.audioOutDevices = r, console.info('Audio IN Devices', t.audioInDevices), console.info('Audio Out Devices', t.audioOutDevices), console.info('Video Devices', t.videoDevices), n && n.getTracks().forEach(function(e) {
                            e.stop()
                        }), e && e(!0)
                    }

                    function l(t) {
                        console.log('device enumeration error: ', t), e && e(!1)
                    }
                    navigator.mediaDevices ? navigator.mediaDevices.enumerateDevices().then(function(e) {
                        for (var t = 0; t !== e.length; ++t) console.log('devs[i] kind :', e[t].kind, e[t].label), e[t].kind === 'audioinput' ? s++ : e[t].kind === 'videoinput' && i++;
                        (s || i) && (navigator.mediaDevices ? navigator.mediaDevices.getUserMedia({
                            audio: s > 0,
                            video: i > 0
                        }).then(function(e) {
                            console.log(12121)
                            n = e, navigator.mediaDevices.enumerateDevices().then(c).catch(l)
                        }).catch(function(e) {
                            console.log('The following error occurred: ' + e.name)
                        }) : navigator.getUserMedia({
                            audio: s > 0,
                            video: i > 0
                        }, function(e) {
                            console.log(424242)
                            n = e, navigator.mediaDevices.enumerateDevices().then(c).catch(l)
                        }, function(e) {
                            console.log('The following error occurred: ' + e.name)
                        }))
                    }).catch(l) : console.error('navigator.mediaDevices not valild!')
                }
            }, {
                key: 'refreshDevices',
                value: function(e) {
                    this.checkDevices(e)
                }
            }, {
                key: 'toggleLocalVideo',
                value: function(e, t, n) {
                    dt.toggleLocalVideo(e, t, n)
                }
            }, {
                key: 'getValidRes',
                value: function(e) {
                    return arguments.length > 1 && void 0 !== arguments[1] && arguments[1] && localStorage.removeItem('res_' + e), new Promise(function(t, n) {
                        dt.getValidRes(e, function(e) {
                            t(e)
                        }, function(e) {
                            n(e)
                        })
                    })
                }
            }, {
                key: 'bestResSupported',
                value: (n = s(v().mark(function e() {
                    var t; var n = arguments
                    return v().wrap(function(e) {
                        for (;;) {
                            switch (e.prev = e.next) {
                                case 0:
                                    return t = n.length > 0 && void 0 !== n[0] ? n[0] : 'any', e.next = 3, this.getValidRes(t)
                                case 3:
                                    return e.abrupt('return', dt.bestResSupported())
                                case 4:
                                case 'end':
                                    return e.stop()
                            }
                        }
                    }, e, this)
                })), function() {
                    return n.apply(this, arguments)
                })
            }, {
                key: 'resSupported',
                value: (t = s(v().mark(function e(t, n) {
                    var o; var r = arguments
                    return v().wrap(function(e) {
                        for (;;) {
                            switch (e.prev = e.next) {
                                case 0:
                                    return o = r.length > 2 && void 0 !== r[2] ? r[2] : 'any', e.next = 3, this.getValidRes(o)
                                case 3:
                                    return e.abrupt('return', dt.resSupported(t, n))
                                case 4:
                                case 'end':
                                    return e.stop()
                            }
                        }
                    }, e, this)
                })), function(e, n) {
                    return t.apply(this, arguments)
                })
            }]), e
        }())
        Dt.unloadJobs = [], Dt.enum = {
            state: wt('new requesting trying recovering ringing answering early active held bridge bridgeGuest hangup destroy purge'),
            direction: wt('inbound outbound'),
            message: wt('display info pvtEvent clientReady'),
            states: Object.freeze({
                new: {
                    requesting: 1,
                    recovering: 1,
                    ringing: 1,
                    destroy: 1,
                    answering: 1,
                    hangup: 1
                },
                requesting: {
                    trying: 1,
                    hangup: 1,
                    active: 1,
                    bridge: 1,
                    bridgeGuest: 1
                },
                recovering: {
                    answering: 1,
                    hangup: 1
                },
                trying: {
                    active: 1,
                    early: 1,
                    hangup: 1,
                    bridge: 1,
                    bridgeGuest: 1
                },
                ringing: {
                    answering: 1,
                    hangup: 1
                },
                answering: {
                    active: 1,
                    hangup: 1
                },
                bridge: {
                    active: 1,
                    early: 1,
                    hangup: 1,
                    bridge: 1,
                    bridgeGuest: 1
                },
                bridgeGuest: {
                    active: 1,
                    early: 1,
                    hangup: 1,
                    bridge: 1,
                    bridgeGuest: 1
                },
                active: {
                    answering: 1,
                    requesting: 1,
                    hangup: 1,
                    held: 1,
                    bridge: 1,
                    bridgeGuest: 1
                },
                held: {
                    hangup: 1,
                    active: 1
                },
                early: {
                    hangup: 1,
                    active: 1,
                    bridge: 1
                },
                hangup: {
                    destroy: 1
                },
                destroy: {},
                purge: {
                    destroy: 1
                }
            })
        }
        var Rt = new Dt(null)
        const xt = Rt
    })(), o) this[r] = o[r]
    o.__esModule && Object.defineProperty(this, '__esModule', {
        value: !0
    })
})()
