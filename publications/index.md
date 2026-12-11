---
title: Publications
nav:
  order: 2
---

# {% include icon.html icon="fa-solid fa-book" %} Publications
Research by members of the Intelligent Radio and Integrated Systems (IRIS) Laboratory is disseminated through top-tier international conferences and journals in RF and microwave engineering. These include leading venues such as the IEEE International Microwave Symposium (IMS), the European Microwave Conference (EuMC), and the IEEE Transactions on Microwave Theory and Techniques (T-MTT), among others.

{% include publication-stats.html %}

## All

{% comment %} links to each year's heading in the list below {% endcomment %}
{% capture years %}{% for c in site.data.citations %}{{ c.date | date: "%Y" }}{% unless forloop.last %},{% endunless %}{% endfor %}{% endcapture %}
{% assign years = years | split: "," | uniq | sort | reverse %}
<nav class="pub-years" aria-label="Jump to year">
  {% for y in years %}<a href="#{{ y }}">{{ y }}</a>{% endfor %}
</nav>

{% include search-box.html %}

{% include search-info.html %}

{% include list.html data="citations" component="citation" style="rich" %}
