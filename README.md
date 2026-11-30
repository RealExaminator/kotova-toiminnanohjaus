# Kotova Toiminnanohjaus

Demo: [https://realexaminator.github.io/kotova-toiminnanohjaus/](https://realexaminator.github.io/kotova-toiminnanohjaus/)

Selaimessa kokeiltava minidemo siivousyrityksen päivittäiseen toiminnanohjaukseen. Sovellusta voi kokeilla ilman kirjautumista tai API-avaimia, eikä sillä ole yhteyttä oikeisiin järjestelmiin. Kaikki demossa käytetty esimerkkidata on kuvitteellista. Lähdekoodi: [https://github.com/RealExaminator/kotova-toiminnanohjaus](https://github.com/RealExaminator/kotova-toiminnanohjaus).

## Käynnistys

Tarvitset Node.js 20:n tai uudemman.

```bash
npm install
npm run dev
```

Avaa [http://localhost:3000](http://localhost:3000).

Käyttäjätunnusta tai salasanaa ei ole. `.env`-tiedostoa ei tarvita. `npm install` käyttää `.npmrc`-tiedoston `legacy-peer-deps`-asetusta, joten erillistä lippua ei tarvitse antaa.

Tuotantoversio:

```bash
npm run build
npm run preview
```

## Mitä kokeilla

Sovellus aukeaa suomeksi. Kielen voi vaihtaa yläpalkista (FI / EN).

1. **Yleiskatsaus** näyttää päivän vuorot, henkilöstön tilanteen ja avoimet poikkeamat.
2. Avaa **Poikkeamat**. Merkitse **Mikko Virtanen** poissaolevaksi tälle päivälle. Hänen keskeneräiset vuoronsa vapautuvat, ja tuuraajat näkyvät perusteluineen.
3. Merkitse sopiva tuuraaja. Onnistuminen jää näkyviin, ja alkuperäinen tekijä säilyy vuoron historiassa.
4. Avaa **Pohjola Medical Centerin** iltavuoro. Sille ei löydy automaattista tuuraajaa. Syy (pätevyys tai työaika) ja päällekkäiset vuorot näytetään, eikä vuoroa kohdisteta väkisin.
5. **Palauta demotiedot** sivupalkista palauttaa alkutilan.

Muutokset tallentuvat tämän selaimen localStorageen (`kotova_operations_state_v1`).

## Lyhyt kuvaus

**Ongelma.** Siivousyrityksen esihenkilön pitää nähdä, kuka on tänään paikalla ja mitkä vuorot ovat auki. Kun työntekijä ilmoittaa äkillisesti poissaolevaksi, päivä pitää järjestää uudelleen ilman, että historia katoaa tai joku päätyy kahteen vuoroon samaan aikaan.

**Ratkaisu.** Demo keskittyy tilanteeseen, jossa työntekijä ilmoittaa äkillisesti olevansa poissa ja esihenkilön täytyy järjestää päivän työvuorot uudelleen. Kirjaus vapauttaa kyseisen päivän suunnitellut ja käynnissä olevat vuorot. Tuuraajaehdokkaat järjestetään käytettävyyden, sopimustuntien, pakollisen pätevyyden ja päällekkäisyyksien mukaan. Jos sopivaa tuuraajaa ei ole, syyt näytetään eikä vuoroa kohdisteta väkisin. Merkitty tuuraaja pitää alkuperäisen tekijän tallessa. Vuorot, tehtävät, työntekijät ja asiakkaat ovat samassa näkymässä, jotta päätös tehdään päivän tilanteesta eikä erillisestä lomakkeesta.

**Valinnat.** React, TypeScript ja Vite. Tila on selaimen localStoragessa, joten demoa voi kokeilla ilman palvelinta ja ilman oikeita henkilötietoja. Kohdistussäännöt ovat yhdessä paikassa: työaika, päällekkäisyys ja hygieniapätevyys tarkistetaan ennen kuin tuuraaja voidaan merkitä. Käyttöliittymä on suomeksi ja englanniksi.

**Testaus.** Kävin läpi yleiskatsauksen, työvuorot, tehtävät, työntekijät, asiakkaat ja poikkeamat. Merkitsin Mikko Virtasen poissaolevaksi, kohdistin vapautuneen vuoron sopivalle tuuraajalle ja tarkistin Pohjolan iltavuoron, jolle tuuraajaa ei löydy. Kieli, poissaolo ja kohdistus säilyvät selaimen päivityksen yli. Demotietojen palautus tyhjentää kokeilun. `npm run build` tuottaa staattisen version.

**Tunnetut rajoitukset.** Tiedot tallentuvat paikallisesti yhteen selaimeen, joten kyseessä ei ole monen käyttäjän palvelu. Demossa ei ole kirjautumista, palkanlaskentaa eikä integraatioita henkilöstö- tai asiakasjärjestelmiin. Mobiilinäkymä on toteutettu ja testattu (valikko, listat ja lomakkeet), mutta tabletinäkymää ei ole erikseen testattu.
