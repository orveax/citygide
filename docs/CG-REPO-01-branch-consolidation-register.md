# City Guide — Branch consolidation register

Snapshot: 2026-12-05. Repository: orveax/citygide. Keep main only after manual branch removal.

Main before consolidation: `af4cad21e2aa69e950fea0bc8e7ea964686fce02`.

This history-preservation merge deliberately retains the current main production tree, adding only this register. All listed branch tips are attached as merge parents, preserving their complete reachable history after branch removal. It is NOT a conventional content merge: branch-only changes are not automatically adopted, and branch ancestry must not be used as evidence that their changes are deployed. Review and selectively reconcile relevant changes by exact historical SHA. Do not restore obsolete UI, stale datasets, unapproved research, visitor gates, or indexing changes. Check branch tips again immediately before deletion; newer commits must be reviewed separately. No branches renamed or deleted by this operation.

## Numbered inventory

| No. | Original branch | Captured tip |
|---:|---|---|
| 01 | `br-03-1-palette-refinement` | `f6f1980df9171a889ed019138a63d9e075624492` |
| 02 | `br-04-visual-hierarchy` | `c622847bc8fdefe4e4f27744e89d453acec61df9` |
| 03 | `cg-sync-2026-12-05` | `26e5921e503562d179ca576b964ca6bddc9b02d7` |
| 04 | `cg-ux-06-trust-refinement` | `8cf85d0a92cca88dc78dd3364e6201a9558e29bd` |
| 05 | `cg-ux-06-unified` | `ac4d678bea5c1a8408e848dc7688999a3e661ebd` |
| 06 | `cg-ux-07-mobile-discovery` | `b87fc3cdd2716a98d218bd2ec1d120caecb4ef72` |
| 07 | `cg-ux-07-shared-details` | `111bdabb67c39e1ffe9a55011d01f2c7b8c2a66d` |
| 08 | `cg-ux-08-2-controlled-integration` | `e94d88cbd4580cce5cb02e873547a9b69e763531` |
| 09 | `cg-ux-08-3-identity` | `0f8594d9361f07e839aa94a4d7590053415b8783` |
| 10 | `cg-ux-08-4-acceptance` | `af78b7db9f853893275296d1d16a0abba08816da` |
| 11 | `cg-ux-09-1-performance` | `1b866fa9fd6f4b41fb3c5346e24df1a35f482d04` |
| 12 | `cg-ux-09-4-browser-ci` | `be038d642d8ab41ae2b55094e4f46e898159673d` |
| 13 | `cg-ux-09-acceptance` | `48a1ef4e7a5b860347a4b569cf854dd2394b9538` |
| 14 | `cg-ux-11-search` | `1e863d70cd015cdb90c1b6a27486882d35a86cdf` |
| 15 | `cg-ux-12-governed-sync` | `dcc85cc20b8d25cbb2a02faaed5cd380895cd690` |
| 16 | `cg-ux-13-product-transformation` | `e81ce24fb026fb9a019f1d1ffd57e817e2f60e10` |
| 17 | `d08-production-copy-and-build-qa` | `5d0d423ec5d8fd5df029ac8d962e94c04ec897c5` |
| 18 | `d17-deep-company-discovery` | `77e19074921e7e7cb99012862ab43a9803a8f3ae` |
| 19 | `d18-company-catalogue-expansion` | `7d447696fb3b2a366ec8b33bf867e4254928dfcf` |
| 20 | `d20-building-service-mapping` | `3fafe7b4abe97779c71ce2c1be7817bab9286c25` |
| 21 | `data/d16-company-directory` | `23e3655ffff57fbe370d393ecd9428317f783c64` |
| 22 | `data/d21-service-expansion-batch01` | `fdf8f0e0a1cf24033284f09f8117c50c9cb0eed7` |
| 23 | `data/d22-expansion-batch02` | `21b82bd775d55aa82f00f24d38a5119a26f43e41` |
| 24 | `data/d23-deep-discovery-batch03` | `ad094be49585807c07fae3a6f1c89443033cf579` |
| 25 | `data/d24-deep-discovery` | `d66c993e110bac858b4472a5213b52006a411086` |
| 26 | `data/d25-deep-discovery` | `3229b0f98092d3484b764dececeb7a6e00121bf3` |
| 27 | `data/d26-deep-discovery` | `f1743da01ffd7334c8e814a66158e35c330da0f2` |
| 28 | `data/d27-deep-discovery` | `38bb4e09997ec2e477c1734cd04d6fc3dfcd3666` |
| 29 | `data/d28-deep-discovery` | `d9e5e1aa42e48bf3c3df163571c6e7e0e30b0825` |
| 30 | `data/d28-tenant-service-followup` | `09c7355ea01d0a8512d2cd3d6f9c15b862a62353` |
| 31 | `data/d29-visitor-verification` | `50c12185289478d9f591470e907da41d3b2ee598` |
| 32 | `data/d30-direct-confirmation` | `096ab7aa7c28421c53017d08e2f4d63fe5a87c5b` |
| 33 | `data/d31-source-expansion` | `a9e8171f894a2045190d334334173ea65aaa8984` |
| 34 | `data/d32-deep-expansion` | `e6fc6cf9e418bd6ae5fcb00a8fc8aa95cda9ad44` |
| 35 | `data/d33-primary-verification` | `36848757bbdde34e69f40187966b1caa4c21788c` |
| 36 | `data/d34-deep-reconciliation` | `bbe2c295634b76ff76672c0e8b4e09a85a4489a1` |
| 37 | `data/d35-operational-premises` | `14eb57d52ea411c87455ba659e1924cfcbd9ead0` |
| 38 | `data/d36-occupancy-branches` | `e97ab12c3b5d9fa5b1033be1d27b5400a1c23ebb` |
| 39 | `data/d37-actual-occupancy` | `c6f2f48cac9ce4d84aecfad83281e201127afe91` |
| 40 | `feat/cg-mux-01-intent-shortcuts-20261119` | `86689093c557346197afb4277a850df73b04ff51` |
| 41 | `feat/cg-mux-02-search-findability-20261119` | `5a305ffe8325746b01b50c1f2494dddb233dfaa6` |
| 42 | `feat/city-expansion-research-20261119` | `be147b6d6713305247529f6993e9b138fa8b16fc` |
| 43 | `feat/d08-05-illustrative-imagery` | `2e7e569fd40dc770484b9c54320c01e2bb1fc1e3` |
| 44 | `feat/d08-finder-city-guide-experience` | `f6f40af1f69e4ade179d6ce5d6610c0db0c2080d` |
| 45 | `feat/d09-published-export` | `b3d84662cfea27843484209f49179b6c4bb96e4d` |
| 46 | `feat/d10-nc32-first-publication` | `2052e8f929f65789d8f5262031f54aecc1748d41` |
| 47 | `feat/d11-finder-full-experience` | `e3221f0491b7d0d9655adc72e978e6ba0ff3b1fb` |
| 48 | `feat/d12-google-maps-listings` | `7816d15a1124d61b4dbe2d90c00cb9ad0c84ea93` |
| 49 | `feat/d13-orveax-approved-listing` | `d87e1ae7f9a945eb90bc12aae52639bdab10ab5d` |
| 50 | `feat/d14-expanded-exploration` | `9d8a2f5b1260b7589148d5f106a97c517ebe1216` |
| 51 | `fix/d15-default-expanded-directory` | `b9665c39f62f99ff2014a6108e5b68846a4ca8a3` |
| 52 | `research/d38-visual-asset-intake-20261110` | `0c5f24685a70e1ae2a5d1fb3def99812d3c870e0` |
| 53 | `research/d39-directory-evidence-sweep-20261110` | `23d51437292c4de3e44a356d29659cadde5bddbf` |
| 54 | `ux-01-sprint1-discovery` | `0cc56689943a2760e2180faab23bc3fb461c65c4` |
| 55 | `ux-02-cards-discovery` | `f46bf30a65bde90032de8c3f083a9c2b71337127` |
| 56 | `ux-03-discovery` | `58d895e9f41af7ac50378099c6ae7d63893c5c0e` |
| 57 | `ux-04-place-navigation` | `d19052eb7ec07868d758b89fba18819d7de8fff1` |
| 58 | `ux-05-directory-conversion` | `d17374bb00695dbadabe0f16be47730203d785c3` |

## Pending content reconciliation

- cg-ux-12-governed-sync: latest review-only reports and sync tooling; validate against current schema and publication gates before adoption.
- cg-sync-2026-12-05: older dataset refresh; reconcile record-by-record against current master, never overwrite current data wholesale.
- cg-ux-13-product-transformation: prior homepage and backlog; reconcile with newer CG-UX-00A–00C architecture.
- Brand and historic UX branches: reconcile against approved identity and current CSS, not wholesale replacement.
- Research branches: retain as historical evidence; do not publish unapproved records, maps or media.
- Other historical data and feature branches: compare substantive content before selectively adopting; ancestry alone is not proof of content equivalence.

Manual deletion is permitted only for the captured tips once the preservation commit is verified on main. Open PRs may close when their heads are deleted. No force-push or production UI changes in this consolidation.

## Follow-up snapshot — concurrent branch updates

- `cg-ux-12-governed-sync`: `428bafec2f218529dd928f6b2518f3bbc06faa02` preserved by follow-up history-only merge. Supersedes its earlier captured tip for manual deletion checks.
