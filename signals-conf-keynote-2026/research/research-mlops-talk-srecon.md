
0:05
Great, great, great, great. Uh, welcome
0:07
everybody. I hope you're having a great
0:09
conference so far. Um, so today we have
0:13
a very interesting topic. We're going to
0:15
dive into production machine learning
0:17
across an entire two decades. So the
0:22
past and the future. So I want to have a
0:24
show of hands here to get a feel. So
0:27
raise your hand if you have ever
0:29
operated a production system. Right? It
0:31
doesn't have to be machine learning
0:33
production system. Yes. Good. And then
0:35
raise your hand if you have operated a
0:37
production machine learning system.
0:39
Let's see. Okay. So there's a lot of
0:42
pain in the room. Uh I can already uh
0:44
see that a lot of this stuff is going to
0:45
resonate. Uh so it's very good as this
0:48
will actually be reminiscing a little
0:50
bit about myself. So I am director of
0:52
markets AI data and platform at Salando.
0:56
Uh I am board member at the ACM and AI
0:58
expert at the UN and the EC. So at
1:02
Salando we are a leading fashion
1:05
organization 18 billion euro GMV 61
1:08
million customers 2 million articles. So
1:11
the reason why I mentioned this is
1:12
because uh through this and many other
1:14
roles I have been able to learn the hard
1:17
things about the hard things of ML
1:20
especially production ML and I want to
1:22
actually take you to this journey. A
1:24
shameless plug, of course, we are
1:26
hiring. If you know of Salando or want
1:28
to know about Salando, check out some of
1:30
the roles. We're looking always for uh
1:32
great people uh especially in the ML
1:34
space. Um particularly some of the use
1:36
cases, right? I mean, I don't want to
1:38
delve, but within organizations at this
1:41
size, AI is used across the board,
1:43
right? things like search and
1:44
recommendations, pricing, fraud
1:46
detection, and now with the shiny Gen
1:49
AI, there are now starting to be some
1:51
use cases like fashion assistant,
1:53
conversational AI, machine translation,
1:55
etc., etc. So, some of the use cases
1:58
here, we're not going to talk about them
1:59
directly, but we're going to talk about
2:01
the underlying foundation to enable this
2:03
kind of uh engines. So, what we're going
2:06
to do is we're going to take this
2:08
journey, right? There's going to be a
2:09
lot of AI generated pictures throughout
2:11
the presentation. Of course, uh we're
2:14
going to go through uh the genesis, the
2:16
messy innovation, the llmops era. That's
2:18
how I categorize them. I found some high
2:20
level uh you know kind of like blocks
2:22
and trends and then from there we will
2:25
actually dive into some reflections um
2:27
uh after covering some of the the
2:29
outlook. So let's actually dive into
2:33
each of them. Right. So we're going to
2:35
first start with the journey to the
2:37
past. So jump into my Delorean, right?
2:40
We're going to first tra travel travel
2:42
to to the past. Uh I don't know how many
2:44
of you know that reference, right? Like
2:46
uh uh but but indeed uh we're going to
2:48
start with each of this in themselves.
2:50
So let's start with the genesis, right?
2:52
Where it all began. I mean probably
2:54
began much earlier, right? But I'm just
2:56
going to claim that it began there,
2:57
right? Um so we started to realize that
2:59
actually the life cycle of a machine
3:01
learning model, it doesn't finish once
3:03
you train them. It actually begins once
3:06
you train them and once you start using
3:07
them, right? Once your model is
3:09
deployed, once the first outliers start
3:12
appearing, once your models start
3:14
drifting and your accuracy starts
3:15
falling and once you actually realize
3:17
that you need to supersede that model,
3:19
that model has quote unquote expired and
3:21
is no longer uh fit. So this is one of
3:24
the initial realizations which was in a
3:26
way you know arguably solidified in one
3:28
of the most popular diagrams that you've
3:31
always seen in every single presentation
3:33
on production machine learning which
3:35
came from this paper. So hi hidden
3:37
technical debt in machine learning
3:38
systems which basically brought this
3:40
image that said machine learning is that
3:42
tiny little blip of sand and the
3:45
operations around it is what is needed
3:47
to actually drive the value of uh those
3:49
machine learning systems. Now this also
3:52
brought in the question on the
3:54
taxonomies uh the data dependencies the
3:56
hidden feedback loops configuration debt
3:59
uh entanglement etc. If you're
4:00
interested I mean I recommend not just
4:02
this reference but many of the
4:04
references that were going through uh
4:06
the the um um uh uh presentation. So we
4:10
started with some of the titans defining
4:12
this architectures. So one of the first
4:14
few ones was Uber's Michelangelo which
4:16
was the platform that came and
4:18
transformed and set basically some of
4:20
the high bar. I mean maybe some of you
4:22
wouldn't remember back then but this was
4:24
a big thing for uh folk in the uh
4:26
machine learning space saying okay you
4:28
can actually have a platform that covers
4:29
the end to end right covering both the
4:31
batch but also the real time as well as
4:34
also the metadata management the
4:37
continuous delivery the uh uh coding
4:40
environments Jupyter notebook
4:41
environments. So back in the day
4:43
revolutionary right and many of other
4:46
platforms started to follow right Sage
4:48
Maker you probably heard of it love it
4:50
or hate it right uh started also in 2017
4:54
other companies also brought came in
4:56
that's back in the day where TensorFlow
4:58
used to be cool right and we also
5:00
started to see like things like TFX etc
5:02
etc so some some some Genesis kind of
5:04
like you know view uh uh from from that
5:06
perspective and then we started asking
5:08
the question okay well so we're starting
5:09
to see these different components in the
5:11
production machine learning stack,
5:13
right? But what is that architectural
5:15
blueprint? What are those components
5:17
that we can all agree on that we can
5:19
actually solidify into a set of
5:21
contracts that then we all know they are
5:24
ubiquitous in any production machine
5:26
learning pipeline, right? So this is one
5:27
of the ones that I actually like drew
5:29
back in 2017. Um you know it takes
5:32
basically your training uh data, your
5:33
artifact store and your inference data.
5:36
What that means is you basically build
5:38
models using training data. You create
5:40
artifacts, right? Those artifacts are
5:42
created through uh you know either um
5:46
interactive jupyter notebooks or through
5:48
distributed training like hyperparameter
5:50
optimization uh etc. Then you have those
5:53
art artifacts that need to be provided
5:55
and used right whether it's for real
5:57
time or batch processing right and then
6:00
finally you want to add a level of
6:02
monitoring to it right as part of that
6:04
you have now data that is processing
6:07
through production right that is
6:09
basically data that you know is going
6:11
through again potentially back to your
6:13
training data and then you have also the
6:15
metadata that flies horizontally across
6:18
your your stack. So I mean this was some
6:20
of the first kind of like you know few
6:21
uh iterations of thinking about what
6:23
could that architectural blueprint would
6:25
be. you know, we're much at a better
6:26
position. For example, at Salando, we
6:28
have defined and we are defining what
6:30
our architectural blueprint is at an
6:31
organizational level and then making
6:33
sure that kind of like teams are able to
6:34
benefit from from that. Now, there was
6:37
also other uh emergence, right? So, we
6:40
started to see what I'd like to call
6:42
flawed machine learning, right? The
6:44
acronym is is better, right? So, flawed
6:46
machine learning, right? started to see
6:48
that when you put machine learning in
6:50
production, the the the the challenges
6:52
that you face are be are much uh harder
6:56
than the ones that you would face with
6:57
traditional software. Not just because
6:59
we have probabilistic systems, not just
7:01
because you have complex data
7:03
dependencies, complex graphs and also
7:05
reproducibility considerations
7:07
around your code data and configuration,
7:10
right? But also you have security risks,
7:13
right? Now you have challenges of
7:15
potential injection at the artifact
7:18
level. You have dependencies that your
7:21
scientists are now realizing actually
7:22
well security is also an important
7:24
element right code vulnerabilities and
7:26
traditional and and non-traditional uh
7:29
uh potential loopholes. So obviously
7:31
this is where other initiatives started
7:33
like um the uh committee that I actually
7:36
started back in 2017 on machine learning
7:38
security with the Linux Foundation uh
7:40
which actually uh came uh uh um um in in
7:44
a timely manner after the OAS published
7:46
their first ML top 10 uh uh initiatives.
7:49
So this is an interesting set of of um
7:53
you know kind of like insights of
7:54
basically when it when it all started.
7:56
Now we move to the to the messy
7:58
innovation right. So yes, okay, we have
8:00
the foundations, we've set some of the
8:02
taxonomy, we set some of the guard rails
8:04
like where some of those components can
8:05
be classified. And then what I
8:07
categorize 2018 to 2022 is the golden
8:10
rush of MLOps. That was actually a
8:12
pretty fun era. I loved it is when we
8:14
went from this of how it started to
8:18
this, right? So all of the vendors that
8:21
started appearing and arising and I want
8:23
to just point out this is back in 2021,
8:26
right? So this this this this chart is
8:29
much bigger now, right? So there were
8:32
some major milestones as well, right? So
8:34
we had some of the releases like data
8:36
bricks coming in with MLflow, right?
8:38
MLflow being experiment tracking and
8:40
then others followed suit or you know
8:42
came more or less at the same time like
8:44
weights and biases uh DVC etc. Netflix
8:47
also brought in model orchestration with
8:49
pipeline coordination. Metaflow right
8:51
came out of Netflix and then was open
8:53
sourced and then others followed like
8:55
ray prefect flight argo etc. So there's
8:58
actually a remergence on prefix for
8:59
example as they're the ones actually
9:01
developing the the fast MCP then other
9:04
other tools like cubeflow right came out
9:06
we were actually part of uh the the core
9:09
team within cubeflow um particularly on
9:11
the machine learning serving so we're
9:13
going to talk a little bit more but
9:14
there was also the race about different
9:16
components so the orchestration with
9:18
things like you know cubeflow obviously
9:20
airflow etc etc but also the race
9:22
towards model serving real-time model
9:24
serving and there were tools again like
9:25
kserve selvin triton bento to ML.
9:29
And when it comes to that latter one,
9:31
this is one of the more interesting
9:33
parts, right? This is where I was
9:34
hitting my head the longest throughout
9:36
this part of the of the journey is how
9:39
do we crack real time machine learning,
9:41
right? And by that what we mean is how
9:43
do we make sure that a science team can
9:46
go from experimentation to production in
9:49
a way that is consistent, standardized,
9:51
and that you get all the free food um um
9:54
by not having to have all of this
9:56
customized custom fast API wrappers
9:59
every time that you want to deploy a
10:00
machine learning model. I can tell you
10:02
that right now, fast forward to 2026,
10:05
we kind of still haven't figured it out.
10:08
But back then, you know, we we managed
10:09
to actually progress quite a lot. The
10:12
reason why it was so hard, it was
10:13
because each of these different
10:15
components we realized that was
10:17
obviously very different to a
10:18
traditional microser. Uh in this case,
10:21
there is semantic uh context in terms of
10:24
the inputs and outputs, right? You you
10:25
benefit by knowing if it's text, if it's
10:27
image, if it's uh etc, etc. And I would
10:30
argue the reason why we have been able
10:32
to advance so so uh much more when it
10:36
comes to the agentic systems which we'll
10:38
talk a little bit about that is because
10:40
that tackled a vertical slice right it
10:42
said we're going to look just at
10:43
generative text and we're going to look
10:45
at generative text across the entire
10:47
stack for inference right whereas here
10:49
you're trying to tackle absolutely
10:50
everything. So there were a couple of
10:52
different u you know attempts, schools
10:54
of thought, approaches uh uh etc. and
10:58
also different interesting uh uh
11:00
perspectives on that. So with that there
11:03
was also the question of we have now
11:04
real-time machine learning in
11:05
production. How do we monitor that? How
11:07
do we ensure service performance,
11:08
machine learning performance,
11:10
explanability, outlier detection, drift
11:12
detection is also standardized. again
11:15
couple of players started coming out and
11:17
then the industry was abstracting and
11:19
exploring abstractions on how do we
11:21
standardize this into architectural
11:22
components right machine learning
11:24
monitoring is another of those areas
11:26
that as of today still not cracked right
11:28
there's not a single silver bullet that
11:30
will just be like you plug and play and
11:32
then you sort out you you solve all of
11:34
your end-to-end machine learning uh
11:35
problems obviously on a slice level that
11:37
is solved 2020 something happened can
11:41
somebody tell me what happened in 2020
11:44
Unexpected accelerator. Anyone
11:48
COVID? We don't remember COVID. That
11:51
was, you know, an era, wasn't it? So,
11:54
the COVID pandemic kicked in and that
11:56
actually like pushed forward this
11:58
already fast pace into another level of
12:02
acceleration. So we started to see a
12:04
large amount of some of these either
12:06
vendors or systems coming out to a
12:09
larger extent and driving either much
12:12
more volume within their customer base
12:14
or whatever or actually new players
12:16
coming into the into the space. So the
12:19
need for machine learning also scaled
12:21
massively right like a lot of
12:22
organizations were trying to capture the
12:24
value of ML within their their domains.
12:28
So within that as well we started
12:30
solidifying the domain of MLOps. Finally
12:32
we started to see some consolidation and
12:34
this is where I would see the nexus
12:36
right a lot of startups started being
12:37
acquired a lot of basically end-to-end
12:39
platforms started to emerge like uh data
12:42
bricks like sage maker etc etc so now we
12:46
go into basically the other uh comet
12:50
that we were not expecting the genai
12:54
you know comet which then brings us to
12:57
the last era the LLMOPS era which is a
13:00
little bit closer to where we are
13:02
So what to set the context I mean we all
13:05
heard like thousands of talks probably
13:06
in this conference about geni agent so
13:08
I'm not going to talk much about that
13:09
but this is when somebody thought about
13:10
the idea why don't we took why don't we
13:12
take a model right that is already
13:13
connected to a system but instead we
13:15
just put it on a loop and we allow it
13:17
access to other things right a little
13:19
bit more involved than that right but at
13:21
the end this started unlocking not just
13:24
a lot of opportunities but it started
13:25
bringing some of the foundational um uh
13:28
some of the foundations back into
13:30
popularity Right. The boring data is
13:32
something that started being brought
13:33
back and said, "Okay, how do we make
13:35
sure that we avoid this garbage in
13:37
garbage out as now we can get the
13:39
acceleration at at a at a significantly
13:41
larger level, right? This acquired a a
13:44
set of new protocols that are driving
13:46
standardization." And this is where I
13:47
argue that a new stack is emerging,
13:50
right? Similar to back in 2015 when
13:52
MLOps Genesis was starting, this is
13:55
where we started to see a uh LLMOPs new
13:58
stack coming out, right? This strategic
14:00
investment into the boring data as well
14:02
as you know standardized uh interfaces
14:04
is what is leading into an explosions of
14:06
protocols right so obviously we've all
14:08
heard about things like MCP right but
14:11
there's all of the letters of the of the
14:13
of the ABC right there's A2A there's
14:16
blah blah blah right so there's now an
14:18
interesting era of messy innovation that
14:21
is happening and I would argue that
14:22
we're going through that same journey uh
14:24
in a very similar way uh as I also
14:27
mentioned like for the MLOps era, we
14:30
also seeing a similar set of security um
14:33
uh things surfacing, right? I mean,
14:35
probably some of you heard about the
14:38
announcement of of Mythos, right? I had
14:40
a bit of a controversial take, right?
14:42
That was like, okay, yes, the next
14:43
model, but all of the potential risks
14:46
were already in place, right? And that's
14:48
also something that we're starting to to
14:50
identify that many of the cyber security
14:52
um vulnerabilities would have also been
14:54
um identified through less powerful
14:56
models. And the way that I see that is
14:58
now that we are catching up with the
15:00
technology that has just gone running,
15:02
we're starting to see the potential that
15:03
it's unlocking. And part of that it
15:05
really is challenging the status quo and
15:08
the societal foundations that we have
15:10
built so that you know the technology
15:12
that we have is sustainable and and
15:14
stable. So as part of this we also have
15:17
started to look a lot into things like
15:19
security for agentic systems together
15:21
with OASP. Now uh we published a set of
15:25
uh taxonomies that allow us to define
15:27
some of the challenges from a security
15:28
perspective that you tend to find in
15:30
this LLM ops stack. So things like data
15:33
poisoning, memory poisoning, etc., etc.,
15:35
etc. So that's an entire talk in itself,
15:37
right? So uh if you're interested, you
15:39
can dive into that. And one ask that I
15:41
have is let's please not make s you know
15:46
SQL injections uh cool again, right? as
15:49
we've started to see uh a little bit of
15:51
a emergence of that and that's a trend
15:52
that we don't want. So as part of this
15:55
emergence of the agentic stack this is
15:56
another attempt to standardize it right.
15:58
So as part of this connected data
16:00
ecosystem we have uh the different
16:03
components like agent orchestration. Uh
16:05
so actually yeah I just recently
16:06
released uh one one framework on that on
16:08
that front called chaos. Uh there's also
16:10
the different MCP routters or protocols
16:14
for communication. There's the guard
16:15
rails moderation. There's the gateways.
16:18
uh for for for routting like LLM.
16:21
There's model orchestration which is
16:22
what you would actually have a little
16:24
bit more of your traditional MLOps.
16:26
There's the hardware scheduling, right?
16:28
Especially if you have models in house.
16:30
There's the observability and also the
16:32
security and metadata. So that is kind
16:35
of like maybe like a take into the new
16:37
stack as we start to see it standardized
16:40
that I presented last year. I think it's
16:41
going to evolve um um um soon. Now there
16:45
are some current limitations. We
16:47
actually uh ran a survey on the state of
16:50
production machine learning operations
16:51
which you can actually find the results.
16:53
Um as part of that survey, we found that
16:56
we are still not there, right? We're
16:58
still very far. We still have about 50%
17:01
of organizations without machine
17:03
learning monitoring. We still have a
17:05
large um uh heterogeneity of providers
17:08
when it comes to model serving. Right?
17:11
So we are still not there yet. Have we
17:13
progressed? Yes, we have. And it's been
17:15
quite a fun journey. Are we now opening
17:17
another kind of worms? Yes, we are.
17:20
Right. So I think we need to make sure
17:21
that we're progressing across both of
17:23
those eras um as we actually uh dive and
17:26
this is you know one of the the examples
17:28
of of you know for production machine
17:29
learning moni monitoring you know what
17:31
do you use you know 50% none right so
17:35
that is
17:37
the story so far right all the way to
17:40
this year well 2025 now what I want to
17:42
do is try to go to the future right and
17:44
this is something that I don't really do
17:46
very often right because I you know
17:48
probably will get 90% of this wrong But
17:50
why not, right? So let's make some
17:51
predictions, right? Like what's going to
17:53
happen in the next 10 years, right? Of
17:55
uh not just MLOps but production ML,
17:57
right? And this including kind of like
17:59
uh also uh other agentic systems. So the
18:02
way that I uh thought about it is I want
18:04
to give a couple of uh predictions,
18:06
right? And and and rank them on high,
18:08
medium, and low, right? So I would say
18:11
2027, you know, not too far away uh a
18:14
little bit uh uh you know, into the
18:15
future. Um you know the certain piece is
18:18
that most organizations will have hired
18:20
their machine learning operations
18:21
engineers they will have already um uh
18:24
introduced at least one personal agent
18:26
across uh their the developer ecosystem
18:29
and maybe even nontechnical and then on
18:31
the less probable unified standard for
18:33
machine learning monitoring emerges
18:34
right so this is something that I have
18:36
been wanting for a long time I want to
18:38
give a shout out to open telemetry as
18:40
they are now introducing at the very
18:42
least standards for genai telemetry
18:44
right and we're starting to see some
18:46
Great advances there and I also think uh
18:49
the LLM ops heterogeneity will peak uh
18:52
next year. So consolidation begins. Uh
18:55
median time to production decreases to
18:58
less than a month. The survey told us
19:00
that the actual median time to predict
19:02
uh to production is still more than a
19:04
month, right? Sometimes sometimes three
19:07
months, sometimes six months, right? So
19:09
this is really something that to me is
19:11
absolutely crazy, right? like the fact
19:12
that it takes us that long to put a
19:14
machine learning model model in
19:16
production obviously in corporate
19:18
environments right uh but we have seen
19:20
some some acceleration uh on that front
19:22
now 2030 right so by 2030 the title is
19:26
LLM ops unifies so most organizations
19:29
have a central machine learning platform
19:31
right this is one that either they build
19:33
or buy um inference subsidies uh stop
19:38
right cost per token peaks right I mean
19:41
so This means right like you know the
19:43
amount we pay for our cloud code tokens
19:45
right right now it's not the full pay
19:47
because you know there's a lot of uh you
19:49
know backing behind that I mean maybe
19:51
maybe not but my prediction is indeed
19:53
that we'll see we'll see a little bit of
19:54
that perhaps then uh popularity of of of
19:58
uh self-service models you know starts
20:00
uh you know exploding as well and this
20:02
is where I see uh a new stack emerging
20:04
so right now we're talking about LLM ops
20:06
I would expect a new stack I don't know
20:08
how to call it autonomous ops autonops I
20:11
don't know right new stack emerges right
20:14
and machine learning monitoring finally
20:16
becomes ubiquitous through the standards
20:18
hopefully 90% as a MLSRE site time to
20:22
prod decreases as well uh 2033 um
20:25
operations for autonomous systems right
20:27
so this stack starts standardizing and
20:29
this is where we have already seen
20:30
glimpses right even within our group we
20:33
saw some interesting projects with auto
20:34
research applied as you know the real
20:37
autoML right and to me that's a super
20:40
exciting field So definitely this will
20:42
be where we're starting to see
20:44
intelligent uh progressive rollouts uh
20:46
self-healing systems uh you know root
20:48
cause analysis and system optimization
20:50
also finally started to be done through
20:53
um maybe not agents but but support uh
20:55
agentic augmentation let's say and then
20:57
the the mlops and lmlops uh stacks start
21:01
to align right and then finally right I
21:03
mean 2035 you know you're making stuff
21:05
up I mean it's too far into the future
21:07
right uh I mean even 2030 but uh
21:09
self-healing systems come all ized next
21:11
bubble right we started to see another
21:13
bubble hype again everybody starts
21:16
talking about this self-healing systems
21:18
in Christmas dinners with the family
21:19
right autonomous rollouts begin to reach
21:22
mass and then finally GPU and inference
21:25
costs are optimized right so that's
21:27
that's that's going to take us some time
21:30
so and still waiting for AGI right
21:32
that's that's my prediction you know
21:34
that is where you know still glimpses
21:36
are are not yet to be seen good so the
21:38
final um the final um um section some
21:42
reflection right when it comes to MLOps
21:45
when it comes to LMOPS right this is
21:48
always uh um um uh proportionate and
21:52
relevant to the context and the time
21:55
right not all teams not all data science
21:57
teams need to have fancy end toend
21:59
machine learning operations platforms
22:02
right it has to be basically also
22:04
relative to the maturity of the stack so
22:07
for some small number of models with a
22:10
small science team, they can
22:11
self-service larger number of models.
22:13
Maybe machine learning engineer is able
22:15
to support many many more models. Maybe
22:17
the organization can actually
22:19
standardize the MLOps engineer. Right?
22:21
So this is actually an entire talk in
22:23
itself. So I've given a little bit more
22:24
of an organizational shape as as kind of
22:26
like your your machine learning
22:28
operations evolve. Now also another
22:30
another takeaway that I want to mention
22:32
is that as of today right we see that
22:34
there's a lot of uh things happening
22:37
throughout the uh software development
22:40
uh pipeline right so writing code
22:42
testing operating there's a lot of tools
22:44
that are emerging for producing code at
22:47
the top of the funnel but there's not as
22:49
much at the bottom of the funnel right
22:50
so that's why we're not seeing you know
22:52
increases of productivity gains that and
22:54
other reasons right you know things like
22:56
you know your cloud code etc but as you
22:58
go down that funnel, you start seeing,
23:02
you know, less and less maturity on
23:03
those tools. So, a call to action to us
23:05
all is how can we actually u invest in
23:08
the tools that are needed to actually
23:10
accelerate the end to end and of course,
23:12
you know, make make the humans happy
23:13
again so that they are not just
23:15
reviewing code, right? They're also like
23:17
creating things. Um, and then obviously
23:20
when it comes to this, there's always an
23:21
element of going from low complexity,
23:24
low scale to actually larger scale but
23:26
with added complexity. Now we need to
23:28
move back kind of like the next level of
23:31
scale but also you know uh uh increasing
23:34
decreasing the complexity right so this
23:35
is really something that I like to think
23:37
about it right for us to think through
23:39
these waves right so first it emerges
23:41
you have your messy innovation you have
23:42
then your consolidation
23:44
and that's it so so if you want to
23:47
actually dive into some of the other
23:48
talks so these are links right to to
23:51
previous talks this is a compilation of
23:52
that if you want the slides you can
23:54
access them through the link on the top
23:55
right and with that thank you and I hope
23:58
you enjoy the rest of the conference.
23:59
Thank you all.
24:01
[applause]
24:05
Thank you. So, thank you so much,
24:06
Alejandro. Um, there are some questions.
24:10
Um, the first one is uh why did uh
24:13
Talando stop maintaining the Spilo? Do
24:16
you know
24:16
the what's right?
24:17
Spilo. Um, I don't know what it's a
24:21
open source library. I don't know.
24:23
So, I can tell you I have no clue.
24:27
[laughter]
24:27
Maybe
24:28
so maybe you know maybe maybe you can
24:30
come and chat afterwards so we can find
24:32
out what that is. Yeah.
24:33
Okay. Um the next one do you think the
24:37
chat language interface will dominate
24:40
the stack or are solutions that are more
24:44
integrated with the data interface
24:46
directly will take over.
24:48
That is such a great question. So, so,
24:50
so in other conferences what I do is we
24:52
need to go beyond the chatbot, right?
24:54
Absolutely no. The future is not a
24:56
chatbot. That would be a very sad
24:58
future, right? So, I think this is just
25:00
a stepping stone, right? Which is just
25:02
going to be legacy. We're going to look
25:03
back at it and be like, "Oh my god, you
25:05
know, that was that boring, you know,
25:07
uh, 1990 something websites, right? Um,
25:10
so I I do believe it will be integrated
25:13
um, uh, workflows, right? as part of
25:16
experiences that are much more
25:17
personalized and not just from a coding
25:20
perspective but also from a user
25:22
experience right when going through
25:23
whether it's like shopping or any others
25:25
but yes
25:27
okay thank you and what do you think uh
25:30
will be the next big shift in m ops or
25:35
um m ops and where do you think most
25:39
teams are still under prepar
25:42
yeah so I mean I would say so that's uh
25:44
very interesting thing and it's also a
25:46
little bit of what I referenced. So I
25:48
would say that as the waves starts um
25:51
they start to mature and they start to
25:53
consolidate. So the MLOps side I think
25:55
it's already starting to consolidate a
25:57
little bit more. We will be as I as my
26:01
predictions let's call it will be
26:03
picking on this LLMOPS uh explosion
26:06
maybe uh in the next couple of years or
26:09
in the next year or so. Um, I do think
26:12
that that stack will also standardize
26:15
and mature, but we will obviously see as
26:18
we actually catch up with what is
26:20
possible with that and what once we
26:21
actually reach that level of of of
26:23
maturity and scale and we actually know
26:25
how to how to uh build that that next
26:28
level of abstraction. Uh, we will unlock
26:30
what could be that next stack, right?
26:32
So, I called it this autonomops or
26:34
autonomous ops. I don't know, right? But
26:36
there will be something that goes beyond
26:38
that that I personally am super excited
26:40
about and it will see a similar wave,
26:42
right? I expect. Yeah,
26:44
I think the the next question is similar
26:46
what you said. What about the
26:48
predictions if the AI becomes so auto
26:51
autonomous that it will deploy itself?
26:54
Yeah.
26:55
Yeah. I mean I would I would I would see
26:57
that from a non-existential perspective,
26:59
right? Right. I mean I I'm really like
27:01
look I look at the current state of the
27:03
production machine learning through the
27:05
survey and just seeing that we haven't
27:07
even reached beyond 50% of of production
27:09
machine learning monitoring and you're
27:10
telling me that there's going to be a
27:11
skynet that just like selfheals itself
27:14
when they don't even understand like you
27:15
know what's going wrong right what I
27:17
would say is having a setup where you
27:20
perhaps have a self-healing system or a
27:23
automation on productionization or even
27:25
automation on uh experimentation and you
27:29
actually do the entire workflow of a of
27:30
a science pipeline. That just means that
27:33
you enable your scientists and your
27:36
domain experts to operate at the next
27:38
level of abstraction, right? So for me,
27:40
the real question is what can we build
27:42
at that next level of abstraction,
27:43
right? It's it's not how can this AI
27:45
just like replace absolutely everything.
27:48
It's more of that former. Yeah,
27:51
we take one more uh one last question.
27:54
Um how do you see machine learning
27:56
governance processing in the coming
27:58
years giving speedly MMA growth and how
28:02
are organization like EU and uh union
28:06
are responding to it so the governance
28:09
yeah you know that's that's interesting
28:11
so so I would say obviously we know the
28:13
EU has been one of the first um um yeah
28:17
kind of uh uh ones to to to tackle the
28:22
governance from a regulator standpoint
28:24
for AI, right? And there's already a lot
28:27
of organizations that are starting to
28:29
introduce some of that governance.
28:31
Examples include the fact that now you
28:33
need to have what they call an AI
28:35
inventory, right? So, this basically
28:36
means you need to know all of the
28:38
machine learning applications that you
28:39
have deployed. And if you ask me, I
28:41
mean, that sounds basic, right? I mean,
28:43
should we know what AI models we have
28:45
deployed? Yes. Right? So I think for me
28:49
it's it's it's it's certainly something
28:51
that you could also see as how do we
28:53
make sure that we are scaling best
28:55
practices in a way that we can make sure
28:59
that at a national and international
29:01
level we have a long long-term
29:04
sustainable technology right so that is
29:08
how you know they're tackling it and
29:09
obviously many organizations are also
29:11
starting to standardize what is that
29:13
architectural blueprint right it's like
29:15
what does good look like putting your
29:17
Jupyter notebook book into production
29:18
without actually any best practice?
29:21
Probably not, right? You know, and then
29:24
you know what does actually better look
29:25
like? So, so that's going to be critical
29:27
for sure. Yeah.
29:28
Okay. Thank you for the interesting
29:31
question session and thank you Alejandro
29:33
for your nice talk.
29:34
Thank you very much.
29:35
Have a great lunch. Bye. [applause]
