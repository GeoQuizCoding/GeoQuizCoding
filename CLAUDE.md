# Upute za Claude

## Autor commitova

Repo je privatan, a Netlify na besplatnom planu gradi samo commitove čiji je autor član Netlify tima. Zato svaki commit potpisuj kao vlasnik repozitorija, a Claude ide kao koautor u poruci commita:

```sh
git config user.name "GeoQuizCoding"
git config user.email "GeoQuizCoding@users.noreply.github.com"
```

Postavi ovo prije prvog commita u sesiji. Ako commit ima drugog autora, Netlify deploy preview javlja „Unrecognized Git contributor” i ne gradi stranicu.

Netlify provjerava i račun koji je napravio push, i autora i committera commita. Ako deploy preview i dalje bude blokiran, pogledaj grešku deploya na Netlify-ju prije nego što mijenjaš kod.

test
