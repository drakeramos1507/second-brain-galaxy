"""Rebuild main.js from engine.js and plugin.js: python3 build.py"""
e = open('engine.js').read(); p = open('plugin.js').read()
open('main.js', 'w').write("/* Second Brain Galaxy for Obsidian. Single file, no dependencies. */\n'use strict';\n" + e + "\n" + p)
print('main.js rebuilt')
