const scope = self.registration.scope;
const prefix = `robot-rescue:${scope}:`;
const cacheName = `${prefix}9d81c68816cc8e70`;
const files = ["assets/spaceship/spaceship.png","assets/story/v2/approval.webp","assets/story/v2/face-confident.webp","assets/story/v2/face-happy.webp","assets/story/v2/face-surprised.webp","assets/story/v2/face-thinking.webp","assets/story/v2/surprise.webp","assets/story/v2/think.webp","assets/story/v2/wave.webp","assets/mission-map/v2/base.webp","assets/mission-map/v2/checkpoint.webp","assets/mission-map/v2/forest.webp","assets/mission-map/v2/mine.webp","assets/mission-map/v2/sky.webp","assets/mission-map/v2/training.webp","assets/mission-map/v2/workshop.webp","assets/audio/effects.wav","assets/backgrounds/checkpoint-bg.webp","assets/backgrounds/forest-bg.webp","assets/backgrounds/launch-bg.webp","assets/backgrounds/mine-bg.webp","assets/backgrounds/planet-bg.webp","assets/backgrounds/training-bg.webp","assets/backgrounds/workshop-bg.webp","assets/badges/badges/command.png","assets/badges/badges/condition.png","assets/badges/badges/debug.png","assets/badges/badges/loop.png","assets/badges/badges/sequence.png","assets/celebration/v2/cheer.webp","assets/characters/bobo-actions/approval.png","assets/characters/bobo-actions/celebrate.png","assets/characters/bobo-actions/hold-gem.png","assets/characters/bobo-actions/sad.png","assets/characters/bobo-actions/surprise.png","assets/characters/bobo-actions/think.png","assets/characters/bobo-actions/v2/collision.webp","assets/characters/bobo-actions/wave.png","assets/characters/bobo-expressions/confident.png","assets/characters/bobo-expressions/confused.png","assets/characters/bobo-expressions/excited.png","assets/characters/bobo-expressions/happy.png","assets/characters/bobo-expressions/playful.png","assets/characters/bobo-expressions/sad.png","assets/characters/bobo-expressions/surprised.png","assets/characters/bobo-expressions/thinking.png","assets/characters/bobo-idle/atlas.png","assets/characters/bobo-walk/atlas.png","assets/characters/portraits/avatar-confused.png","assets/characters/portraits/avatar-happy.png","assets/characters/portraits/cover-wave.png","assets/course-cover/v2/background.webp","assets/course-cover/v2/bobo-wave-hd.webp","assets/course-cover/v2/logo.webp","assets/effects/flame-full.png","assets/gems/v2/command.png","assets/gems/v2/condition.png","assets/gems/v2/debug.png","assets/gems/v2/loop.png","assets/gems/v2/sequence.png","assets/index-BjiWRgEZ.js","assets/index-DnjSuto-.css","assets/reward/v2/loop.png","assets/spaceship/launch-platform.png","assets/spaceship/placement.json","assets/tiles/forest/v1.2/bush-a.png","assets/tiles/forest/v1.2/bush-b.png","assets/tiles/forest/v1.2/bush-c.png","assets/tiles/forest/v1.2/bush-d.png","assets/tiles/forest/v1.2/flowers-a.png","assets/tiles/forest/v1.2/flowers-b.png","assets/tiles/forest/v1.2/foliage.png","assets/tiles/forest/v1.2/grass-a.png","assets/tiles/forest/v1.2/grass-b.png","assets/tiles/forest/v1.2/grass-c.png","assets/tiles/forest/v1.2/grass-d.png","assets/tiles/forest/v1.2/grass-e.png","assets/tiles/forest/v1.2/grass-f.png","assets/tiles/forest/v1.2/rock-a.png","assets/tiles/forest/v1.2/rock-b.png","assets/tiles/forest/v1.2/sprig.png","assets/tiles/forest/v1.2/tree-a.png","assets/tiles/forest/v1.2/tree-b.png","assets/tiles/forest/v1.3/foliage.png","assets/tiles/forest/v1.3/sprig.png","assets/tiles/workspace/v5/checkpoint/door-closed.png","assets/tiles/workspace/v5/checkpoint/door-open.png","assets/tiles/workspace/v5/checkpoint/floor-0.png","assets/tiles/workspace/v5/checkpoint/floor-1.png","assets/tiles/workspace/v5/checkpoint/floor-2.png","assets/tiles/workspace/v5/checkpoint/floor-3.png","assets/tiles/workspace/v5/checkpoint/light-green.png","assets/tiles/workspace/v5/checkpoint/light-red.png","assets/tiles/workspace/v5/checkpoint/terminal.png","assets/tiles/workspace/v5/checkpoint/wall.png","assets/tiles/workspace/v5/mine/cliff.png","assets/tiles/workspace/v5/mine/crystal.png","assets/tiles/workspace/v5/mine/floor-0.png","assets/tiles/workspace/v5/mine/floor-1.png","assets/tiles/workspace/v5/mine/floor-2.png","assets/tiles/workspace/v5/mine/floor-3.png","assets/tiles/workspace/v5/mine/gravel.png","assets/tiles/workspace/v5/mine/rocks.png","assets/tiles/workspace/v5/training/battery.png","assets/tiles/workspace/v5/training/crate.png","assets/tiles/workspace/v5/training/floor-0.png","assets/tiles/workspace/v5/training/floor-1.png","assets/tiles/workspace/v5/training/floor-2.png","assets/tiles/workspace/v5/training/floor-3.png","assets/tiles/workspace/v5/training/generator.png","assets/tiles/workspace/v5/training/wall.png","assets/tiles/workspace/v5/workshop/crate.png","assets/tiles/workspace/v5/workshop/floor-0.png","assets/tiles/workspace/v5/workshop/floor-1.png","assets/tiles/workspace/v5/workshop/floor-2.png","assets/tiles/workspace/v5/workshop/floor-3.png","assets/tiles/workspace/v5/workshop/machine-fixed.png","assets/tiles/workspace/v5/workshop/tools.png","assets/tiles/workspace/v6/checkpoint/circuit.png","assets/tiles/workspace/v6/checkpoint/reactor.png","assets/tiles/workspace/v6/checkpoint/server.png","assets/tiles/workspace/v6/mine/gravel.png","assets/tiles/workspace/v6/workshop/floor-0.png","assets/tiles/workspace/v6/workshop/floor-1.png","assets/tiles/workspace/v6/workshop/floor-2.png","assets/tiles/workspace/v6/workshop/floor-3.png","assets/tiles/workspace/v6/workshop/gear.png","assets/tiles/workspace/v6/workshop/locker.png","assets/tiles/workspace/v6/workshop/machine-broken.png","assets/tiles/workspace/v6/workshop/parts.png","assets/tiles/workspace/v6/workshop/repair.png","assets/ui/workspace/ornaments-v1/checkpoint/badge.png","assets/ui/workspace/ornaments-v1/checkpoint/vignette.png","assets/ui/workspace/ornaments-v1/mine/badge.png","assets/ui/workspace/ornaments-v1/mine/vignette.png","assets/ui/workspace/ornaments-v1/workshop/badge.png","assets/ui/workspace/ornaments-v1/workshop/vignette.png","index.html"];
const hashes = ["sha256-Nl2y9f2n5lk3O050frnstmGze5hgUL9/CLNQeFwKk2o=","sha256-tu1jkZHp3L3rgZzFwVuXuCW7PPOk91TvqLjfop3mRK4=","sha256-aXS2eZvFxGOn7R8a2WSZWVxhtDV/SeZvPFMBNj7ESP4=","sha256-HitR7iPli77g1DmPwB7PpRQhinNneZr48XyeBhTf/NU=","sha256-VnOUN8OcyHI6OewzsjVtnHrc2dAP1WZ8eK/pvzUOfek=","sha256-By6Ln1efRBHsyebFMCsGcD3ma3zkjMUptu0MVzD9h+I=","sha256-mOuLywAAMwcXxHNFQY2Mx4f3aroTCt1fq3sG1kpWGRs=","sha256-rWrUV0+0N/jFllzFQw+3+l38zukpRgjjbPawO9Bt0gI=","sha256-Vfa2yqDleJPmuTkxPZ7isjSImLDKTaFg1r2AyrvM+Qc=","sha256-VzcOcPcGQvLC0tS0CETtLo+PT/GyJd3HrqV0ZwlloMg=","sha256-NlOfFOE5VvkoAwO3aC5xIrbd9vt2Jm/tDd9GGQwR7Qk=","sha256-k4d2wfRVAqrykiiZFPtU0NsW1LyZy5WZzhPLQVBxiOs=","sha256-VVy2wzaOC9RNInKDoTjm8Nx3AU2xO/Mhh0b0fIgpcyw=","sha256-ZY4jz7Q3ys/cIE/2Yv9BERoYDjcM310Uc6PDowZmuXo=","sha256-p2Xmgkd8a3LPUhuvQJ4qNtSShf+kv7ZwXASNMch+Pi4=","sha256-UcTkoY+s7Jq9hE9+V6QO97/I0ztW4CAcPBSB3wbMON0=","sha256-MrIt6orAcod+Ef5oUx0ql2lTcE0izJwatEypYNIm8M4=","sha256-fFFLX4GYWQOwM7xKZpF3lRD87QqxmKl2/tYPXFINZWU=","sha256-zT5VXsr3G/RRgE7GeDXSrcchQG6/AQYqPvTEW5tVm2I=","sha256-gxtaowr8rmRQuCGlz1jET4Q0Kk7UXoXqsyp2krQQMWg=","sha256-QDqXAf4JoRKrtd+b4IMyPdWd5/XwprKf9lQ+IPRIEWU=","sha256-KzDjCn9c820sEvoyzbD7BSHFw3H1SpBov7c6WqG73yU=","sha256-caJzNqeNJAJhqhldWEZne59QlV9y30oht6cCaa+5kYk=","sha256-qlxgTjQZEb5IOwqpmSl6KLDmUUP99q0Pjrmc0oaiE2s=","sha256-KN8tIPHqpoHEZWdsqC9y3cgKunbwqHNC10wCoxa9We0=","sha256-DK3GwoIfqSM2E+cxEn7RQpQrSiOuBt/JI6EvovQ0TnQ=","sha256-xxi9S9JF5lYL/Wxl8Flpi2YarQkT8bJaIjqeNdBdi8w=","sha256-MBDE0XSLlY/R3V4BXKxmKRCK5L3RHeOIdDeGRj9fyGc=","sha256-JI+Ret0jkIoJCQf8/P6wL8QMOsXdMy3jYB+lhltsrxg=","sha256-Cfx1x8yvxpvXJhZK8WfZXnveiRZ+cf9WMzXei0BQtCs=","sha256-GR9qx1x03CRmz785j2ruoFDE/zC1OdVmZGLVbU4/Osw=","sha256-+AFqFAO6Qln6mRO1d5qS1yJE+B4l9dCVIYc46WbfC18=","sha256-L/yiNGQuWhfNVnEsDwdmIJiWTmKYro4SHS/Gpnxbh7Q=","sha256-MVNBRQrjPS4I9v3lrlUAmGrvzqF/CfFMyG4go5w0mYs=","sha256-fa6z4/5s4C56hCKoKkJ6nI3KAwOhmhtZYg37LWmzuME=","sha256-4yom/cIimCDUJ/F2n43qddnVHkWl5AUIyqUlAr+pFRg=","sha256-uJAGp2xelkx+01kjd1XwhtRVssS8vS+p7fhocLI0ki4=","sha256-3QmmlzIkLYivcCWMu7vKbOdIa0f3764OSfEFFH0C+tU=","sha256-LmO1ALU+B8/3FIUs+BT4XQka9KHyegv1NH2jzErNQLY=","sha256-SlId92jEVYR+e/nUSGMkXzN1egdVl/pyiuklTiGWJe4=","sha256-vGuF1eAZo3h/eAJRzAjF9Ki+sd7uZs3FHmj5iXXZHlk=","sha256-G4e8QaDGmm/dzGX0JR/OCzAPJ+YlbqKQGbZEfRBLSnI=","sha256-bgTklbhoxzX3yDosoXWlRNZGdMQ7g+qyBqi6FZVk3ng=","sha256-QWoEdWbbQ5pjDlozw2Wx1lMMNOd87WJWn3mTjMT5Bao=","sha256-qcqVPYWdH7haTiu9UG4uSXRBFHSAHShwLkvdNEGStKw=","sha256-kLBXZ2CMu5ACrLMM685VkoeVM2MuiTFWnQthX71jJ28=","sha256-1sbl21WAMZF739OZMuupsu2uphBGus6tWYzbCdIJ6rI=","sha256-82YBsgBky5XY+F41OrXuYB6OLgG4bLk9by0oFhqtK/Q=","sha256-SLCUgYpqGPBSIFZPb0T3VYjuR9+j7LiHB68HDoa0Pqg=","sha256-hPv0FFykm3EvVy0ehcqIVSJgctZdCdfzu7dWbiK4tYY=","sha256-kPS5V1msob7fNhmsXXrUTRiIlVOPfrw+KicXiNqPLQw=","sha256-vriQF6I8/cJq07YIpPXHpL2u7hens3/WbolMMsD+/DE=","sha256-IUqKdoHmM4SdlWyQbC6Y4gZ6GrS8/2Bxth59gwoCBho=","sha256-YHx2kDYDYehDfhi594iIQreejyNkJNJM9quS0pRks5s=","sha256-Tw8ZZMjcJxAC/1Je73+PBfd1Ph59Yjx5bF7godH8Jf8=","sha256-W/3by62/IZBbW5N4DjaMx2HbSkzcD/zyb82A8YlROxg=","sha256-ITdmQLtCiHJydkQH0jBNj0yAvyKThpjROBCReuRP10g=","sha256-wUZh2/xVf7qvDvyC6Yk7625rJNfqLxSmO4qmBMJhb0w=","sha256-xaQoyjlXMQGKpN8ukyr+BjoFr1Ke6gYcgWZihLKmlS8=","sha256-ayG0d+XdyQOhUiZ6nxW0qi6ZOROKKlx/HmCb/Oz9zzw=","sha256-4Xb37a1ctGe2sWUjnVOf6ukcwTBv2gXG1DeO3SkNqzI=","sha256-lpNy18EsyWiVoRu8S120BD6XpqDnigaaiTKg0ONOPGU=","sha256-5Pehz6LOEk7JZzHc9VrqisWX7n289kWB998aOqalvJE=","sha256-jG870asFdvtm55ys1nIJn0E1SiFzTXDc0uV6CqfQC8k=","sha256-/ROPGQ4hnXUw9Bv6LQ7UouHQzXjgskl5zp06ozwXoo0=","sha256-Psoow2Lt3NuCyr/iuuJNh6yINIp20bk4kMHKQvoeTLI=","sha256-wlXnfSOBeZqwVIso+xtaV+tBTsX8NxLz1YpHpQllfgs=","sha256-Y5haBzoC+1rM4Oe1lyUY3XgjJ5z1pJ17q+UDqv2Cpk0=","sha256-HOWoNJ+fLdPO4OxcruJgyVvJrpmLmmMC0GB42gh+ndQ=","sha256-3Hrqi0S06Z0YoQkPrxYbp8hAE2ok4uLd2Pyy99gFabo=","sha256-Opx5tuZl0uexIwqRFmuaIdehghn01GXlLNNDGppeRdM=","sha256-MQrJbeU/cUpVeyVB72f+poWj5pSfS9kr3NDwk5WwbFw=","sha256-JNtPJpeW2NvAg2Ry6gBY8Lv8RSUxFYJHd2+q+k81Pcs=","sha256-PIdb6jcRCuYXIod+XuyDb69hcPkjCAo1JIpFqstxwtI=","sha256-aSqVxPK4FiKP9QDcT2V50FBuZadcdKxfGVK56Dy3Ts4=","sha256-GkzpKfG6ZN5TMzncqr9skX1LcpkpPzotE/pSpfvKrU8=","sha256-ievtV9mdwCAZLHejvwWoOcANDVoXnjBJWOzTIbGycXY=","sha256-M5Bo1eb8plBJrBkPrNw5NEgUniwV4hCAuhhg4V2o+m4=","sha256-7zD/YoF0UIKJQnNm5i2Nku2YPcu4Pekf1/80AbCzkwI=","sha256-c2AqwZDnm7FJPKoIgqTuLNlqbCzMHcB/VfPEVf8ikkc=","sha256-9b1AwxZyl2BJpTnSYZhrKXQnDWZKlqc0znTWsRRS50E=","sha256-b/N0amy9TU+sV+RusKthQ6pa/HbsnLusHIUPTyew4HU=","sha256-x3tiGY3r9csuRN9wdMlS1q6++GQTnCP2nxtSs60iwW0=","sha256-SE/SnAi7UEoF8QqTcXdSqKvyEJl/nhV88JQ7QYgOUrY=","sha256-AAQ64ONd9pIUYNG5jANVJk3qWn3VWnMOuve89m0FKHo=","sha256-vxkXVxT4OOjmfvqPyqLR4qbrez7kyoGqshpqbl7by98=","sha256-jMApS//m+Aj4lN/0FLlgT1ymk6OFV+3CMbZa43++dHk=","sha256-cf1OnvYFzplvhO1QgjHG8Iy+yyHPZ6nuwWnBC+fVXYk=","sha256-zJs68n3LtecmZhC2vRb+bWHUG/dpPhaUXc63b0wGgl4=","sha256-3bsF+4LZkselg6sP+bVnNLkAw9YoOaidhgVzkLZzyIA=","sha256-3u3EaSPUytBffROhZIeSigBpgODlh0lXFOUpfBXMiqo=","sha256-lEm+1OcBy/Xmg8X7LD6fmw+okll1XNcDmnO2Crkryy8=","sha256-wMBiGZER55lBB0H80BCBnB9fZG4dtyz8bxFSYP7mdQ8=","sha256-iNk5ZI2JpR5jd+Rp3GUw0NLja82HoJ7/oSFXSluSJms=","sha256-OkBy+2r3OUeAxPvR8PE/UFy0SibzXLbTedMzRp/FoVk=","sha256-hhY9q7TaMnTHga/zlW+ewhe0lrVE1LSSynuWhrkJ9TE=","sha256-P3KQix+cgrzaVwStYYUc2oeFK8scaUu+FKNYW1G9YyE=","sha256-B4QrfcX2EZ/Y0mvI9VmSGqrx3I0fsNloes+GFiun3Uk=","sha256-T4+tccZSmVElatv2uCLRpjYAQLlIKd2jxJTdQAwE+Zk=","sha256-4b3HgaO8jkLPm+WwHLpeaQWc4BNvq19h5MBqpy79k+U=","sha256-xulv3BJDuG1SLqaosGhfAWUQ+DGLpPCwB0TTgM0OaG4=","sha256-HFHdZCzVeL5/JoBzgZA07erelwb5hYXO2/U+hrrRXHE=","sha256-MEN2pO7dt8+GZFHsBbl4y30K0U5CGHzOq+QNE7aplJE=","sha256-h0YTqo8/x4owvJi9G7W4kx/NcIkaZTISw66AZRZd2j0=","sha256-FJnrhtlLBBWpBusQUIuQRuRnbwwESjZqsSOBKTXeR1U=","sha256-8LRohAY3fCEqbrdWTHE2IRP0ybSf4d0OOgXS38mAlkk=","sha256-osW2Ry7h6C8YX6WEbofPhqwyxGBGaJa2d/dqsLoYYJM=","sha256-xI/cE9XS6ba1Ygn7cqRz6Rr3Gr1VfuYg8Dp0mY9Khro=","sha256-+StECG4aaA1wJVf4GVqJO5pfP74m1GXS86ujWomVLMc=","sha256-8zEuxcu6WSu2rq9CTYColu1p2nwz2N1vHLCJAFR80gU=","sha256-tEZjtW8MNJdsnImIXmsUjzNA7vEAvNMcYBUVjeSRuBY=","sha256-EXfLyMPMT8oeOoRSJd3/Jy61vfJTLiFDRuuVZzXnQ44=","sha256-eCkfBWrd/pAvmneH0IkG9XmuMTAMtiq8GwUCiqwqNqo=","sha256-NuZGnaOUU3vYbi4XbVH5GSTHGasD7pAsXfsn84cOY4I=","sha256-ZitlUC+NKepeoCqQM4E64Ooyt2g06PSuo+bj0Q1TlXk=","sha256-qGi9XOq1B7Us8NFOZtkp7xu7vG+1ciAMimZqzZcE8GI=","sha256-qrbo+jarLWH1b9/86yGj6u37z9dVrjf65UATmm82NmA=","sha256-wsxSLWIsPduQQKFJfv+hZIbTj5YIk4Tx35hSUhQDwqQ=","sha256-5iLaguLtihORTi7Fsn4dE9rdmitUPYwS8NFKz9sZKNM=","sha256-JAckzYjaYV7d23O4Ji+osVajW1zaUa48lpNnPniM1XI=","sha256-S1+9JLbbawt+pez9dhukgP70kM8RXAIT8AXJmmWkkG0=","sha256-PB2LXj3tA3JhnM26K/S4mHuXwuL1YzkcYl8gfCwrJX4=","sha256-Q27ig8j/kDPQJb1UMR+5w0dXYBcT/LpcS5iRArUEwsk=","sha256-/QQBHU+51zyx6VE4KN115xxLklLGMYutHBZCYGozwy0=","sha256-2ZCZWZU/5YmSsJJvp9rAG7wZfu/Wu6hBASn8LpHzBVg=","sha256-gVyRuKSjsfLLP2UkJ9/+4S0a6WcEgmdWigpqY0CJPxA=","sha256-nhnycKWZIz/uO2uXJ8tmDyUS9aRdJzBvlW36/nE0v/g=","sha256-HCr7JLrc5SNHm+bxOrf/FweXjX4oxikXihL4lMPfwps=","sha256-N8rxmqyZqhZOO12vw5TF5z4FnwYZrB1p9037iG95Q2w=","sha256-AJ6uCC1DAmSOD2Fr5wKLK9wqPNjASFVMRSQcooNkfXs=","sha256-d6ZPr+I9b3VPunz52Fdl6Ix/zskzweRq+5peIcYNHqg=","sha256-VqNv54tqjOqn7BuSuy47LfZm5RhdUm2mPFMGzJzrT+8=","sha256-ZOYcTl4C1kEJm+MQWIYJ/JwchMbWNDIFup+G+IRztCU=","sha256-cCQlfKT6GdCxTTkuEKd2x15Is3N/EnosJ9e+Rp3duJs=","sha256-2BbpwvNQGg6PmHM/jER8rKfM3pjbbj4gcx+B5lx5Ssg=","sha256-PoeiGxsxd470L975PePbISKC5qEcan5Q9zrYC+3k/3E=","sha256-Pz8bM2+t5aZ85KNkZgwPlwox8p5F9aIQOug1ta/XXa8=","sha256-6kfavd34U+AO/Qi85mITsjkD3EyyWu9zHQ/gnYA1KIk="];
const known = new Set(files.map((file) => new URL(file, scope).href));
const entry = new URL('index.html', scope).href;

const integrity = new Map([...known].map((url, i) => [url, hashes[i]]));

async function populate(cache, urls) {
  const queue = urls.values();
  let failure;
  async function download() {
    for (const url of queue) {
      if (failure) return;
      const options = { integrity: integrity.get(url) };
      try {
        // Reuse a matching HTTP response, then bypass stale or invalid entries.
        const response = await fetch(url, { ...options, cache: 'force-cache' })
          .catch(() => fetch(url, { ...options, cache: 'reload' }));
        if (!response.ok) throw new Error(url);
        await cache.put(url, response);
      } catch (error) {
        failure = error;
      }
    }
  }
  await Promise.all(Array.from({length: 6}, download));
  if (failure) throw failure;
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    try {
      await populate(cache, known);
    } catch (error) {
      await caches.delete(cacheName);
      throw error;
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    await self.clients.claim();
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
    }
  })());
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = '';
  const target = url.href === scope && event.request.mode === 'navigate' ? entry : url.href;
  if (!known.has(target)) return;
  event.respondWith((async () => {
    return (await caches.match(target, {cacheName})) || fetch(event.request);
  })());
});


// Only the controlling worker can certify its own manifest.
self.addEventListener('message', (event) => {
  if (event.data?.type !== 'classroom-cache') return;
  const port = event.ports[0];
  event.waitUntil((async () => {
    try {
      if (!event.data.repair && !(await caches.has(cacheName))) return port.postMessage(false);
      const cache = await caches.open(cacheName);
      const present = new Set((await cache.keys()).map(request => request.url));
      const missing = [...known].filter(url => !present.has(url));
      if (missing.length && event.data.repair) {
        await populate(cache, missing);
      }
      port.postMessage(!missing.length || event.data.repair);
    } catch {
      port.postMessage(false);
    }
  })());
});
